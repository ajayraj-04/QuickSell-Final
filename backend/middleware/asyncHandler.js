// middleware/asyncHandler.js - a small helper.
// If the database gives an error inside a route, this sends it to the error handler in server.js
// (so the server does not crash).

module.exports = function (fn) {
  return function (req, res, next) {
    fn(req, res, next).catch(next);
  };
};
