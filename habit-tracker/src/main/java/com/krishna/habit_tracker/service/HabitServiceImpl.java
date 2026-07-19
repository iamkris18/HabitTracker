package com.krishna.habit_tracker.service;

import com.krishna.habit_tracker.Entity.Habbit;
import com.krishna.habit_tracker.Entity.HabbitEntry;
import com.krishna.habit_tracker.Entity.UserEntry;
import com.krishna.habit_tracker.Enums.Status;
import com.krishna.habit_tracker.dao.HabbitDao;
import com.krishna.habit_tracker.dao.HabbitEntryDao;
import com.krishna.habit_tracker.dao.UserEntryDao;
import com.krishna.habit_tracker.dto.HabbitRequestDto;
import com.krishna.habit_tracker.dto.HabitCreateRequestDto;
import com.krishna.habit_tracker.dto.HabitResponseDto;
import com.krishna.habit_tracker.dto.HabitUpdateRequestDto;
import com.krishna.habit_tracker.exception.DuplicateHabitException;
import com.krishna.habit_tracker.exception.InvalidHabitDataException;
import com.krishna.habit_tracker.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Default implementation of {@link HabitService}, backed by JPA
 * repositories.
 * <p>
 * {@code @RequiredArgsConstructor} (Lombok) generates a constructor for
 * all {@code final} fields below. Spring then uses that constructor to
 * inject the three repositories automatically - this is "constructor
 * injection", the recommended way to do Dependency Injection in Spring,
 * because it makes every dependency explicit and required (no object
 * can exist in a half-wired state), and it's straightforward to supply
 * fakes for in a unit test.
 */
@Service
@RequiredArgsConstructor
public class HabitServiceImpl implements HabitService {

    private final HabbitDao habbitDao;
    private final HabbitEntryDao habbitEntryDao;
    private final UserEntryDao userEntryDao;

    /** {@inheritDoc} */
    @Override
    @Transactional(readOnly = true)
    public List<HabitResponseDto> getHabitsForMonth(String username, int year, int month) {
        YearMonth yearMonth = resolveYearMonth(year, month);

        return userEntryDao.findByName(username.trim())
                // A user who has never saved anything yet simply has no habits -
                // that's a normal, valid state, not an error, so we return an
                // empty list instead of throwing a "not found" exception.
                .map(user -> loadHabitsForUserAndMonth(user, yearMonth))
                .orElseGet(List::of);
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public HabitResponseDto createHabit(String username, HabitCreateRequestDto request) {
        UserEntry user = getOrCreateUser(username.trim());
        String name = request.getName().trim();

        // Reject a duplicate name up front with a clear 409, rather than
        // letting it fail later with a confusing constraint violation (or,
        // worse, silently merging into an existing habit).
        habbitDao.findByUserEntryAndNameIgnoreCase(user, name).ifPresent(existing -> {
            throw new DuplicateHabitException("A habit named '" + name + "' already exists.");
        });

        Habbit habit = new Habbit();
        habit.setUserEntry(user);
        habit.setName(name);
        habit.setGoal(request.getGoal().trim());
        habit.setColor(request.getColor());
        habit.setIcon(request.getIcon());
        habit.setCategory(request.getCategory());
        habit.setFrequency(request.getFrequency());
        habit.setTargetType(request.getTargetType());
        habit.setDescription(request.getDescription() == null ? "" : request.getDescription().trim());
        habit.setActive(true);
        habit.setDisplayOrder(nextDisplayOrder(user));

        Habbit saved = habbitDao.save(habit);
        return toResponseDto(saved, List.of());
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public HabitResponseDto updateHabit(String username, Long habitId, HabitUpdateRequestDto request) {
        Habbit habit = getOwnedHabitOrThrow(username, habitId);

        // Only overwrite fields that were actually sent - this is what
        // makes the same method work for both a full edit-form save AND
        // the quick active/inactive toggle, which only sends `active`.
        if (request.getName() != null) {
            String newName = request.getName().trim();
            habbitDao.findByUserEntryAndNameIgnoreCase(habit.getUserEntry(), newName)
                    .filter(other -> !other.getId().equals(habit.getId()))
                    .ifPresent(other -> {
                        throw new DuplicateHabitException("A habit named '" + newName + "' already exists.");
                    });
            habit.setName(newName);
        }
        if (request.getGoal() != null) {
            habit.setGoal(request.getGoal().trim());
        }
        if (request.getColor() != null) {
            habit.setColor(request.getColor());
        }
        if (request.getIcon() != null) {
            habit.setIcon(request.getIcon());
        }
        if (request.getCategory() != null) {
            habit.setCategory(request.getCategory());
        }
        if (request.getFrequency() != null) {
            habit.setFrequency(request.getFrequency());
        }
        if (request.getTargetType() != null) {
            habit.setTargetType(request.getTargetType());
        }
        if (request.getDescription() != null) {
            habit.setDescription(request.getDescription().trim());
        }
        if (request.getActive() != null) {
            habit.setActive(request.getActive());
        }

        Habbit saved = habbitDao.save(habit);
        return toResponseDto(saved, List.of());
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public void deleteHabit(String username, Long habitId) {
        Habbit habit = getOwnedHabitOrThrow(username, habitId);
        // Entries are removed automatically by the entity's
        // cascade = ALL, orphanRemoval = true mapping (see Habbit.entries).
        habbitDao.delete(habit);
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public HabitResponseDto toggleEntry(String username, Long habitId, LocalDate date) {
        Habbit habit = getOwnedHabitOrThrow(username, habitId);

        habbitEntryDao.findByHabbitAndDateBetween(habit, date, date).stream()
                .findFirst()
                .ifPresentOrElse(
                        existing -> habbitEntryDao.delete(existing), // already completed -> un-complete it
                        () -> {
                            HabbitEntry entry = new HabbitEntry();
                            entry.setHabbit(habit);
                            entry.setDate(date);
                            entry.setStatus(Status.COMPLETED);
                            habbitEntryDao.save(entry);
                        }
                );

        YearMonth yearMonth = YearMonth.from(date);
        List<Integer> completedDays = habbitEntryDao
                .findByHabbitAndDateBetween(habit, yearMonth.atDay(1), yearMonth.atEndOfMonth())
                .stream()
                .map(entry -> entry.getDate().getDayOfMonth())
                .sorted()
                .toList();

        return toResponseDto(habit, completedDays);
    }

    /**
     * {@inheritDoc}
     * <p>
     * {@code @Transactional} wraps every database operation in this
     * method (the get-or-create user, each habit's delete-then-insert of
     * entries, and the cleanup of unsubmitted habits) in a single
     * database transaction. If anything fails partway through - say, the
     * 3rd habit in the grid hits a problem - Spring automatically rolls
     * back everything already done in this call, so the month's data
     * either ends up fully saved or completely unchanged. Without this,
     * a failure partway through would leave some habits saved and others
     * not, silently corrupting that month's data.
     */
    @Override
    @Transactional
    public List<HabitResponseDto> saveHabitsForMonth(String username, int year, int month, List<HabbitRequestDto> habits) {
        YearMonth yearMonth = resolveYearMonth(year, month);
        validateCompletedDaysAreInRange(habits, yearMonth);

        UserEntry user = getOrCreateUser(username.trim());
        LocalDate monthStart = yearMonth.atDay(1);
        LocalDate monthEnd = yearMonth.atEndOfMonth();

        // Habit names present in this save request. Used below to work out
        // which of the user's OTHER habits (not in this request) need their
        // checkmarks cleared for this month, since the frontend always
        // sends a full snapshot of the grid, not a partial diff.
        Set<String> submittedNames = habits.stream()
                .map(dto -> dto.getName().trim().toLowerCase())
                .collect(Collectors.toSet());

        for (HabbitRequestDto dto : habits) {
            Habbit habit = getOrCreateHabitWithDefaults(user, dto.getName().trim());
            replaceEntriesForMonth(habit, dto.getCompletedDays(), yearMonth, monthStart, monthEnd);
        }

        clearUnsubmittedHabitsForMonth(user, submittedNames, monthStart, monthEnd);

        return loadHabitsForUserAndMonth(user, yearMonth);
    }

    /**
     * Builds the response list for a user + month: every habit the user
     * owns, each paired with whichever of its entries fall in that month.
     */
    private List<HabitResponseDto> loadHabitsForUserAndMonth(UserEntry user, YearMonth yearMonth) {
        LocalDate start = yearMonth.atDay(1);
        LocalDate end = yearMonth.atEndOfMonth();

        return habbitDao.findByUserEntry(user).stream()
                .sorted(Comparator.comparing(Habbit::getDisplayOrder))
                .map(habit -> {
                    List<Integer> completedDays = habbitEntryDao.findByHabbitAndDateBetween(habit, start, end)
                            .stream()
                            .map(entry -> entry.getDate().getDayOfMonth())
                            .sorted()
                            .toList();
                    return toResponseDto(habit, completedDays);
                })
                .toList();
    }

    /** Maps a Habbit entity + its resolved completedDays into the DTO the frontend consumes. */
    private HabitResponseDto toResponseDto(Habbit habit, List<Integer> completedDays) {
        return new HabitResponseDto(
                habit.getId(),
                habit.getName(),
                habit.getGoal(),
                habit.getColor(),
                habit.getIcon(),
                habit.getCategory(),
                habit.getFrequency(),
                habit.getTargetType(),
                habit.getDescription(),
                habit.isActive(),
                habit.getDisplayOrder(),
                habit.getCreatedAt(),
                completedDays
        );
    }

    /**
     * Looks up a habit by id and confirms it belongs to the given
     * username, throwing a 404 either way (unknown id, or a real habit
     * that belongs to someone else) rather than a 403 - this avoids
     * confirming to a caller whether a given id exists at all for
     * another user, which is a minor but real information leak.
     */
    private Habbit getOwnedHabitOrThrow(String username, Long habitId) {
        Habbit habit = habbitDao.findById(habitId)
                .orElseThrow(() -> new ResourceNotFoundException("Habit " + habitId + " not found"));

        if (!habit.getUserEntry().getName().equalsIgnoreCase(username.trim())) {
            throw new ResourceNotFoundException("Habit " + habitId + " not found");
        }
        return habit;
    }

    /** The next free displayOrder for a user's habit list - new habits are appended to the end. */
    private int nextDisplayOrder(UserEntry user) {
        return habbitDao.findByUserEntry(user).stream()
                .mapToInt(Habbit::getDisplayOrder)
                .max()
                .orElse(-1) + 1;
    }

    /**
     * Finds the user's existing habit with this name (case-insensitive),
     * or creates a new one with placeholder defaults for the fields the
     * legacy bulk-save endpoint doesn't know about (goal/color/icon/
     * category/frequency/targetType). Those defaults only apply to
     * habits created through the OLD /api/habits/{username}/{year}/{month}
     * PUT endpoint - habits created through the real Add Habit form use
     * {@link #createHabit} instead, which sets every field from the form.
     */
    private Habbit getOrCreateHabitWithDefaults(UserEntry user, String name) {
        return habbitDao.findByUserEntryAndNameIgnoreCase(user, name)
                .orElseGet(() -> {
                    Habbit habbit = new Habbit();
                    habbit.setName(name);
                    habbit.setUserEntry(user);
                    habbit.setGoal("Daily");
                    habbit.setColor("#6c63ff");
                    habbit.setIcon("bi-check2-circle");
                    habbit.setCategory("Other");
                    habbit.setFrequency("daily");
                    habbit.setTargetType("checkbox");
                    habbit.setDescription("");
                    habbit.setActive(true);
                    habbit.setDisplayOrder(nextDisplayOrder(user));
                    return habbitDao.save(habbit);
                });
    }

    /**
     * Finds the user by username, or auto-creates a bare-bones record if
     * this is the first time we've seen this username. This stands in
     * for real registration until Spring Security login is added; at
     * that point this method will only need to change to look users up
     * by their authenticated identity instead of a raw path variable.
     */
    private UserEntry getOrCreateUser(String username) {
        return userEntryDao.findByName(username)
                .orElseGet(() -> {
                    UserEntry user = new UserEntry();
                    user.setName(username);
                    return userEntryDao.save(user);
                });
    }

    /**
     * Replaces all of a habit's entries within one month with a fresh
     * set built from the given day numbers. We delete first and insert
     * after rather than trying to diff old vs. new entries individually,
     * because it's simpler and the result is identical either way: the
     * "Save" button always represents the complete desired state for
     * that month, not an incremental change.
     */
    private void replaceEntriesForMonth(Habbit habit, List<Integer> completedDays, YearMonth yearMonth,
                                         LocalDate monthStart, LocalDate monthEnd) {
        habbitEntryDao.deleteByHabbitAndDateBetween(habit, monthStart, monthEnd);

        List<HabbitEntry> entries = completedDays.stream()
                .distinct() // defensive: ignore accidental duplicate day numbers from the client
                .map(day -> {
                    HabbitEntry entry = new HabbitEntry();
                    entry.setHabbit(habit);
                    entry.setDate(yearMonth.atDay(day));
                    entry.setStatus(Status.COMPLETED);
                    return entry;
                })
                .toList();

        habbitEntryDao.saveAll(entries);
    }

    /**
     * Clears this month's checkmarks for any of the user's habits that
     * were NOT part of the current save request. This happens, for
     * example, when a habit row is cleared out in the UI and the grid is
     * saved again - the habit definition itself is kept (it may still
     * have history in other months), but this month's entries for it
     * are removed since the user no longer wants them checked.
     */
    private void clearUnsubmittedHabitsForMonth(UserEntry user, Set<String> submittedNames,
                                                 LocalDate monthStart, LocalDate monthEnd) {
        habbitDao.findByUserEntry(user).stream()
                .filter(habit -> !submittedNames.contains(habit.getName().trim().toLowerCase()))
                .forEach(habit -> habbitEntryDao.deleteByHabbitAndDateBetween(habit, monthStart, monthEnd));
    }

    /**
     * Checks every completed day against the ACTUAL length of the given
     * month (28-31 depending on month and leap year), which is the one
     * validation rule Bean Validation annotations can't express on their
     * own since they don't have access to which month a value belongs to.
     */
    private void validateCompletedDaysAreInRange(List<HabbitRequestDto> habits, YearMonth yearMonth) {
        int daysInMonth = yearMonth.lengthOfMonth();
        for (HabbitRequestDto dto : habits) {
            boolean hasOutOfRangeDay = dto.getCompletedDays().stream().anyMatch(day -> day > daysInMonth);
            if (hasOutOfRangeDay) {
                throw new InvalidHabitDataException(
                        "Habit '" + dto.getName() + "' has a completed day that does not exist in "
                                + yearMonth + " (that month only has " + daysInMonth + " days)");
            }
        }
    }

    /**
     * Wraps {@link YearMonth#of} so an invalid year/month combination
     * (which shouldn't normally reach here, since the controller already
     * validates the ranges) produces our standard error response instead
     * of an unhandled runtime exception.
     */
    private YearMonth resolveYearMonth(int year, int month) {
        try {
            return YearMonth.of(year, month);
        } catch (Exception ex) {
            throw new InvalidHabitDataException("Invalid year/month: " + year + "/" + month);
        }
    }
}
