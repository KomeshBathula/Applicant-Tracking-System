const PASSWORD_SPECIAL_CHARACTERS = "!@#$%^&*()_+-=[]{};':\"\\|,.<>/?";

export const hasPasswordSpecialCharacter = (value) =>
    [...value].some((character) => PASSWORD_SPECIAL_CHARACTERS.includes(character));
