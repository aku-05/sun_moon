using SunMoon.Api.Models;

namespace SunMoon.Api.Services
{
    public class SunCalculator
    {
        // the sun is 0.833 degrees below the horizon at sunrise and sunset
        private const double Horizon = -0.833;

        public SunInfo GetSunInfo(DateOnly date, double latitude, double longitude, TimeZoneInfo timeZone)
        {
            var noon = LocalNoon(date, timeZone);
            var solarNoon = FindSolarNoon(noon, longitude);

            var info = new SunInfo
            {
                SolarNoon = TimeZoneInfo.ConvertTime(solarNoon, timeZone)
            };

            double? hourAngle = HourAngle(solarNoon, latitude);

            if (hourAngle == null)
            {
                bool isSunUp = Altitude(solarNoon, latitude) > Horizon;

                info.Status = isSunUp ? "polar day" : "polar night";
                info.DayLengthMinutes = isSunUp ? 24 * 60 : 0;
                return info;
            }

            var sunrise = FindEvent(solarNoon, latitude, longitude, -1);
            var sunset = FindEvent(solarNoon, latitude, longitude, 1);

            info.Sunrise = TimeZoneInfo.ConvertTime(sunrise, timeZone);
            info.Sunset = TimeZoneInfo.ConvertTime(sunset, timeZone);
            info.DayLengthMinutes = (int)Math.Round((sunset - sunrise).TotalMinutes);

            return info;
        }

        public static DateTimeOffset LocalNoon(DateOnly date, TimeZoneInfo timeZone)
        {
            var noon = date.ToDateTime(new TimeOnly(12, 0));
            return new DateTimeOffset(noon, timeZone.GetUtcOffset(noon));
        }

        private static DateTimeOffset FindSolarNoon(DateTimeOffset near, double longitude)
        {
            var utc = near.ToUniversalTime();
            var midnight = new DateTimeOffset(utc.Date, TimeSpan.Zero);
            double minutes = 720 - 4 * longitude - EquationOfTime(utc);
            var result = midnight.AddMinutes(minutes);

            // take the solar noon closest to the local noon
            while ((result - utc).TotalHours > 12) result = result.AddDays(-1);
            while ((result - utc).TotalHours < -12) result = result.AddDays(1);

            return result;
        }

        private static DateTimeOffset FindEvent(DateTimeOffset solarNoon, double latitude, double longitude, int direction)
        {
            var time = solarNoon;

            // the sun moves a little during the day, so repeat with the new time
            for (int i = 0; i < 4; i++)
            {
                double? hourAngle = HourAngle(time, latitude);
                if (hourAngle == null) break;

                var noon = FindSolarNoon(solarNoon, longitude)
                    .AddMinutes(EquationOfTime(solarNoon) - EquationOfTime(time));

                time = noon.AddMinutes(direction * hourAngle.Value * 4);
            }

            return time;
        }

        private static double? HourAngle(DateTimeOffset time, double latitude)
        {
            double declination = Declination(time);
            double cos = (SkyMath.Sin(Horizon) - SkyMath.Sin(latitude) * SkyMath.Sin(declination))
                / (SkyMath.Cos(latitude) * SkyMath.Cos(declination));

            if (cos < -1 || cos > 1)
            {
                return null;
            }

            return SkyMath.ToDegrees(Math.Acos(cos));
        }

        private static double Altitude(DateTimeOffset solarNoon, double latitude)
        {
            return 90 - Math.Abs(latitude - Declination(solarNoon));
        }

        private static double Tilt(double t)
        {
            return 23.439291 - 0.0130042 * t;
        }

        private static double Declination(DateTimeOffset time)
        {
            double t = SkyMath.Centuries(time);
            return SkyMath.ToDegrees(Math.Asin(SkyMath.Sin(Tilt(t)) * SkyMath.Sin(SkyMath.SunLongitude(t))));
        }

        // difference in minutes between the sun and the clock
        private static double EquationOfTime(DateTimeOffset time)
        {
            double t = SkyMath.Centuries(time);
            double longitude = SkyMath.SunLongitude(t);

            double rightAscension = SkyMath.ToDegrees(Math.Atan2(
                SkyMath.Cos(Tilt(t)) * SkyMath.Sin(longitude),
                SkyMath.Cos(longitude)));

            double difference = SkyMath.Normalize(280.46646 + 36000.76983 * t - 0.00569 - rightAscension);
            if (difference > 180) difference -= 360;

            return difference * 4;
        }
    }
}
