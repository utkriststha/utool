export const field = (name, label, value, extra = {}) => ({
  name,
  label,
  value,
  type: "number",
  ...extra,
});
export const choice = (name, label, value, options) =>
  field(name, label, value, { options });
