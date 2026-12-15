import { createAsyncThunk } from "@reduxjs/toolkit";
import { EarthServices } from "../../../services/earth/earthServices";

const earthServices = new EarthServices();

export const getEarthPictures = createAsyncThunk(
    "earth/getEarthPictures",
    async () => {
        const pictures = await earthServices.getLatestPictures();
        return pictures;
    }
);

export const getEarthDates = createAsyncThunk(
    "earth/getEarthDates",
    async () => earthServices.getAvailableDates()
);

export const getEarthByDate = createAsyncThunk(
    "earth/getEarthByDate",
    async (isoDate) => earthServices.getPicturesByDate(isoDate)
);
