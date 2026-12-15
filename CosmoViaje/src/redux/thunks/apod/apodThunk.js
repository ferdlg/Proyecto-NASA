import { createAsyncThunk } from "@reduxjs/toolkit";
import { ApodServices } from "../../../services/apod/apodServices";

const apodServices = new ApodServices();

export const getApodPictures = createAsyncThunk(
    "apod/getApodPictures",
    async () => {
        const data = await apodServices.getRecentPictures();
        return data;
    }
);

export const getApodByDate = createAsyncThunk(
    "apod/getApodByDate",
    async (isoDate) => {
        const picture = await apodServices.getPictureByDate(isoDate);
        return picture;
    }
);
