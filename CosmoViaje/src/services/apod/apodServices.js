import axios from "axios";

const decodeEntities = (text) => text
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&apos;|&#039;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

const stripText = (text = "") => decodeEntities(text)
    .replace(/<[^>]*>/g, " ")
    .replace(/^\s*Explanation:\s*/i, "")
    .replace(/\s+/g, " ")
    .trim();

const toPicture = (item) => ({
    id: item.post_id ?? item.date,
    date: item.date,
    title: stripText(item.title),
    explanation: stripText(item.explanation),
    credit: stripText(item.credit),
    image: item.hdurl || "",
    alt: stripText(item.alt) || stripText(item.title),
    mediaType: item.media_type,
});

const toLegacyCode = (isoDate) => isoDate.slice(2).replace(/-/g, "");

export class ApodServices {
    constructor() {
        this.baseUrl = import.meta.env.VITE_APOD_BASE_URL
            || "https://science.nasa.gov/wp-json/wp/v2/apod-basic/";
    }

    async getRecentPictures() {
        try {
            const response = await axios.get(this.baseUrl, {
                params: { per_page: 25 },
            });
            const pictures = Array.isArray(response.data) ? response.data : [];
            return pictures
                .filter((item) => item.media_type === "image" && item.hdurl)
                .map(toPicture);
        } catch (e) {
            console.error("Error get apod pictures:", e);
            const status = e?.response?.status;
            throw new Error(status ? `Status Code ${status}` : "No se pudo contactar APOD");
        }
    }

    async getPictureByDate(isoDate) {
        try {
            const response = await axios.get(`${this.baseUrl}${toLegacyCode(isoDate)}`);
            const item = response.data;
            if (!item || item.date !== isoDate) return null;
            return toPicture(item);
        } catch (e) {
            if (e?.response?.status === 404) return null;
            console.error("Error get apod by date:", e);
            const status = e?.response?.status;
            throw new Error(status ? `Status Code ${status}` : "No se pudo contactar APOD");
        }
    }
}
