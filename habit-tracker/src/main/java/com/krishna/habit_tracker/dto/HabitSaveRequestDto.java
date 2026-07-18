package com.krishna.habit_tracker.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

/**
 * The full body of a "save a month's habits" request: the entire grid of
 * habit rows the user currently has filled in.
 * <p>
 * This wraps the list in an object (rather than accepting a bare JSON
 * array as {@code @RequestBody List<HabbitRequestDto>}) so that Spring
 * reliably validates every item inside the list. Bean Validation does
 * not consistently cascade into elements of a top-level list parameter,
 * but it does cascade into a {@code @Valid} field on a wrapper object -
 * this is a common Spring gotcha worth knowing.
 */
@Data
public class HabitSaveRequestDto {

    @NotNull
    @Valid
    private List<HabbitRequestDto> habits;
}
