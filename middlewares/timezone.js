const moment = require("moment-timezone");

module.exports = (req, res, next) => {
  const oldJson = res.json;

  res.json = function (data) {
    try {
      let json = JSON.stringify(data, (key, value) => {
        if (value instanceof Date) {
          return moment(value)
            .tz(process.env.TIME_ZONE || "Asia/Jakarta")
            .format("YYYY-MM-DD HH:mm:ss");
        }

        if (
          typeof value === "string" &&
          /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)
        ) {
          return moment(value)
            .tz(process.env.TIME_ZONE || "Asia/Jakarta")
            .format("YYYY-MM-DD HH:mm:ss");
        }

        return value;
      });

      const parsed = JSON.parse(json);
      return oldJson.call(this, parsed);
    } catch (err) {
      console.error("Timezone middleware error:", err);
      return oldJson.call(this, data);
    }
  };

  next();
};
