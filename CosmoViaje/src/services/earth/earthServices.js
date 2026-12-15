import axios from "axios";

const ARCHIVE = "https://epic.gsfc.nasa.gov/archive/natural";

const toPicture = (item) => {
    const [day, clock = ""] = String(item.date).split(" ");
    const [year, month, date] = day.split("-");
    const lat = item.centroid_coordinates?.lat;
    const lon = item.centroid_coordinates?.lon;

    return {
        id: item.identifier,
        date: day,
        time: clock.slice(0, 5),
        image: `${ARCHIVE}/${year}/${month}/${date}/jpg/${item.image}.jpg`,
        lat: typeof lat === "number" ? lat : null,
        lon: typeof lon === "number" ? lon : null,
        caption: item.caption || "Foto de la Tierra tomada desde el espacio.",
    };
};

export class EarthServices {
    constructor() {
        this.baseUrl = import.meta.env.VITE_EARTH_BASE_URL
            || "https://epic.gsfc.nasa.gov/api/natural";
    }

    async getLatestPictures() {
        const response = await axios.get(this.baseUrl);
        const items = Array.isArray(response.data) ? response.data : [];
        return items.filter((item) => item.image && item.date).map(toPicture);
    }

    async getAvailableDates() {
        const response = await axios.get(`${this.baseUrl}/available`);
        const dates = Array.isArray(response.data) ? response.data : [];
        return dates.filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date));
    }

    async getPicturesByDate(isoDate) {
        try {
            const response = await axios.get(`${this.baseUrl}/date/${isoDate}`);
            const items = Array.isArray(response.data) ? response.data : [];
            return items.filter((item) => item.image && item.date).map(toPicture);
        } catch (error) {
            if (error.response?.status === 404) return [];
            throw error;
        }
    }
}
