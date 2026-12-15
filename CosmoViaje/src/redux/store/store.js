import { configureStore } from "@reduxjs/toolkit";
import exoplanetsReducer from "../slices/exoPlanets/exoplanetsSlice";
import marsReducer from "../slices/mars/marsSlice";
import apodReducer from "../slices/apod/apodSlice";
import earthReducer from "../slices/earth/earthSlice";

const store = configureStore({
    reducer:{
        exoplanets: exoplanetsReducer,
        mars: marsReducer,
        apod: apodReducer,
        earth: earthReducer
    }
})
export default store; 
