export function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

export function isOptionalString(value) {
    return value === undefined || value === null || typeof value === "string";
}
