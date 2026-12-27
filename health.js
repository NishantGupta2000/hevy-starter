// Reports whether the keys exist. It never returns the keys themselves.
module.exports = (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    ok: true,
    hevyKeysAdded: Boolean(process.env.HEVY_CLIENT_ID && process.env.HEVY_CLIENT_SECRET),
  });
};
