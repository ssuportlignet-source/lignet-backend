const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "No autorizado" });

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, "lignet_secret");
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: "Usuario no válido" });

    if (user.banned?.isBanned) {
      return res.status(403).json({
        message: `Tu cuenta ha sido eliminada por ${user.banned.reason}. Nombre de moderador: ${user.banned.moderator}. Contacta a ssupport.lignet@gmail.com para tener soporte de nuestro equipo.`
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Token inválido" });
  }
};
