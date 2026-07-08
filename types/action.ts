// A server action error that may (or may not) belong to a specific field.
// `field` unset means the error applies to the form as a whole (e.g. RHF's
// reserved "root" key) rather than any one input.
export type ActionError<Field extends string = string> = { field?: Field; message: string };
