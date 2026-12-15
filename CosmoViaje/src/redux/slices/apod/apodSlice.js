import { createSlice } from "@reduxjs/toolkit";
import { getApodPictures } from "../../thunks/apod/apodThunk";

const apodSlice = createSlice({
    name: "apod",
    initialState: {
        loading: false,
        error: null,
        data: [],
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
        .addCase(getApodPictures.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(getApodPictures.fulfilled, (state, action) => {
            state.loading = false;
            state.data = action.payload;
        })
        .addCase(getApodPictures.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message;
        });
    },
});

export default apodSlice.reducer;
