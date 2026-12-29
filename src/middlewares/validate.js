export const validate = (schema, source = "body") => (req, res, next) => {
  const result = schema.safeParse(req[source], { reportInput: false });

  if (!result.success) {
    const details = result.error.issues.map(({ path, message }) =>
      path.length ? `${path.join(".")}: ${message}` : message,
    );

    return res.status(400).json({ error: `Datos inválidos. ${details.join(". ")}` });
  }

  res.locals.validated ??= {};
  res.locals.validated[source] = result.data;
  next();
};
