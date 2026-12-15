import { createSlice } from "@reduxjs/toolkit";
import { getEarthPictures } from "../../thunks/earth/earthThunk";

const earthSlice = createSlice({
    name: "earth",
    initialState: {
        loading: false,
        error: null,
        data: [],
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
        .addCase(getEarthPictures.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(getEarthPictures.fulfilled, (state, action) => {
            state.loading = false;
            state.data = action.payload;
        })
        .addCase(getEarthPictures.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message;
        });
    },
});

export default earthSlice.reducer;
