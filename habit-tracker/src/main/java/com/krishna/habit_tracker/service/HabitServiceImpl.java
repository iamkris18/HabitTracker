package com.krishna.habit_tracker.service;

import com.krishna.habit_tracker.Entity.Habbit;
import com.krishna.habit_tracker.Entity.HabbitEntry;
import com.krishna.habit_tracker.Entity.UserEntry;
import com.krishna.habit_tracker.Enums.Status;
import com.krishna.habit_tracker.dao.HabbitDao;
import com.krishna.habit_tracker.dao.HabbitEntryDao;
import com.krishna.habit_tracker.dao.UserEntryDao;
import com.krishna.habit_tracker.dto.HabbitRequestDto;
import com.krishna.habit_tracker.dto.HabitResponseDto;
import com.krishna.habit_tracker.exception.InvalidHabitDataException;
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
            Habbit habit = getOrCreateHabit(user, dto.getName().trim());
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
                .sorted(Comparator.comparing(Habbit::getId))
                .map(habit -> {
                    List<Integer> completedDays = habbitEntryDao.findByHabbitAndDateBetween(habit, start, end)
                            .stream()
                            .map(entry -> entry.getDate().getDayOfMonth())
                            .sorted()
                            .toList();
                    return new HabitResponseDto(habit.getId(), habit.getName(), completedDays);
                })
                .toList();
    }

    /**
     * Finds the user's existing habit with this name (case-insensitive),
     * or creates a new one if this is the first time it's been saved.
     * Reusing habits by name is what lets a habit's history persist
     * across months instead of being recreated - and disconnected -
     * every time the grid is saved.
     */
    private Habbit getOrCreateHabit(UserEntry user, String name) {
        return habbitDao.findByUserEntryAndNameIgnoreCase(user, name)
                .orElseGet(() -> {
                    Habbit habbit = new Habbit();
                    habbit.setName(name);
                    habbit.setUserEntry(user);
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
        habbitEntryDao.deleteByHabbitId(habit.getId());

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
