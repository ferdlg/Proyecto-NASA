import Gallery from "../../components/gallery/gallery";
import Title from "../../components/utils/title";
import Subtitle from "../../components/utils/subtitle";
import "../../assets/styles/pages/_galleryStars.css";
import "../../assets/styles/pages/_arrive.css";
import { createPortal } from "react-dom";
import { useDispatch } from "react-redux";
import { useCallback, useEffect, useState } from "react";
import { getApodByDate, getApodPictures } from "../../redux/thunks/apod/apodThunk";
import Stack from "@mui/material/Stack";
import Pagination from "@mui/material/Pagination";
import DataCard from "../../components/CardData/dataCard";
import { Typography } from "@mui/material";
import CustomModal from "../../components/modal/CustomModal";
import ButtonBack from "../../components/ButtonBack/button";

const APOD_FIRST_DATE = "1995-06-16";

const todayIso = () => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
};

const formatDate = (value) => {
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("es-CO", { dateStyle: "long" });
};

const StarsGallery = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const [imagesPage] = useState(6);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [data, setData] = useState([]);
    const [openIndex, setOpenIndex] = useState(null);
    const [birthDate, setBirthDate] = useState("");
    const [searching, setSearching] = useState(false);
    const [tripOpen, setTripOpen] = useState(false);
    const [searchMessage, setSearchMessage] = useState("");
    const [searchResult, setSearchResult] = useState(null);
    const [searchOpen, setSearchOpen] = useState(false);
    const [finderOpen, setFinderOpen] = useState(false);
    const maxDate = todayIso();

    const dispatch = useDispatch();
    const lastImage = currentPage * imagesPage;
    const firstImage = lastImage - imagesPage;
    const pagination = data.slice(firstImage, lastImage);

    const handlePageChange = (event, value) => {
        setCurrentPage(value);
    };

    const handleOpen = (index) => setOpenIndex(index);
    const handleClose = () => setOpenIndex(null);

    const searchByBirthDate = async (event) => {
        event.preventDefault();
        setSearchOpen(false);
        setSearchResult(null);

        if (!birthDate) {
            setSearchMessage("Elige el día en que naciste.");
            return;
        }
        if (birthDate < APOD_FIRST_DATE) {
            setSearchMessage("Ese día todavía no había foto. La primera es del 16 de junio de 1995.");
            return;
        }
        if (birthDate > maxDate) {
            setSearchMessage("Ese día todavía no llega. Elige uno que ya pasó.");
            return;
        }

        setTripOpen(true);
        setFinderOpen(false);
        setSearching(true);
        setSearchMessage("");
        const minWait = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 400 : 2200;
        const [result] = await Promise.all([
            dispatch(getApodByDate(birthDate)),
            new Promise((resolve) => setTimeout(resolve, minWait)),
        ]);
        if (getApodByDate.fulfilled.match(result)) {
            if (!result.payload) {
                setSearchMessage("Ese día no hay foto. Prueba con otro.");
            } else if (!result.payload.image) {
                setSearchMessage("Ese día hubo un video, no una foto.");
            } else {
                setSearchResult(result.payload);
            }
        } else {
            setSearchMessage("Ups, el viaje se detuvo. Inténtalo otra vez.");
            console.error("Error al buscar la foto del día", result.error);
        }
        setSearching(false);
    };

    useEffect(() => {
        if (!tripOpen) return undefined;
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        document.body.classList.add("time-trip-open");
        return () => {
            document.body.style.overflow = previous;
            document.body.classList.remove("time-trip-open");
        };
    }, [tripOpen]);

    const loadPhotos = useCallback(async () => {
        setLoading(true);
        setError(false);
        const result = await dispatch(getApodPictures());
        if (getApodPictures.fulfilled.match(result)) {
            setData(result.payload);
            setLoading(false);
        } else {
            setError(true);
            setLoading(false);
            console.error("Error al obtener las fotos del día", result.error);
        }
    }, [dispatch]);

    useEffect(() => {
        loadPhotos();
    }, [loadPhotos]);

    return (
        <div className="gallery__stars place-arrive" data-place>
            <div className="gallery__stars-title">
                <Title text={"GALERÍA DEL CIELO"}></Title>
                <Subtitle text={"Foto astronómica del día, las más recientes."}></Subtitle>
                <div className="button-row">
                    <ButtonBack />
                </div>
            </div>
            <div className="gallery__stars-gallery">
                {searchResult && (
                    <div className="gallery__stars-result">
                        <DataCard>
                            <img src={searchResult.image} alt={searchResult.alt} className="cardData__img" />
                            <Typography variant="subtitle1" fontWeight="bold" color="black">{searchResult.title}</Typography>
                            <Typography variant="body2" color="text.secondary">{formatDate(searchResult.date)}</Typography>
                            <button type="button" className="btn-primary" onClick={() => setSearchOpen(true)}>Ver más</button>
                        </DataCard>
                    </div>
                )}
                {loading && (
                    <div className="gallery-status">
                        <p>Cargando imágenes…</p>
                        <div className="gallery-skeleton" aria-hidden="true">
                            {Array.from({ length: 6 }).map((_, index) => (
                                <div key={index} className="gallery-skeleton__card" />
                            ))}
                        </div>
                    </div>
                )}
                {error && !loading && (
                    <div className="gallery-status">
                        <p>No se pudieron cargar las imágenes. Vuelve a intentar.</p>
                        <button type="button" className="btn-primary" onClick={loadPhotos}>Volver a intentar</button>
                    </div>
                )}
                {!loading && !error && data.length === 0 && (
                    <div className="gallery-status">
                        <p>No hay fotos para mostrar en este momento.</p>
                    </div>
                )}
                {!loading && !error && data.length > 0 && (
                    <>
                        <Gallery>
                            {pagination.map((photo, index) => (
                                <DataCard key={photo.id}>
                                    <img src={photo.image} alt={photo.alt} className="cardData__img" />
                                    <Typography variant="subtitle1" fontWeight="bold" color="black">{photo.title}</Typography>
                                    <Typography variant="body2" color="text.secondary">{formatDate(photo.date)}</Typography>
                                    <button type="button" className="btn-primary" onClick={() => handleOpen(index)}>Ver más</button>
                                    <CustomModal open={openIndex === index} handleClose={handleClose}>
                                        <div className="gallery__stars-modal">
                                            <Typography variant="h5" fontWeight="bold" gutterBottom color="black">{photo.title}</Typography>
                                            <img src={photo.image} alt={photo.alt} className="modal__photo" />
                                            <Typography variant="body2" color="text.secondary">{formatDate(photo.date)}</Typography>
                                            <Typography className="gallery__stars-copy" variant="body1" color="black">{photo.explanation}</Typography>
                                            {photo.credit && (
                                                <Typography variant="body2" color="text.primary">Crédito: {photo.credit}</Typography>
                                            )}
                                        </div>
                                    </CustomModal>
                                </DataCard>
                            ))}
                        </Gallery>
                        <Stack spacing={2} direction="row" justifyContent="center" sx={{ mt: 4 }}>
                            <Pagination
                                count={Math.ceil(data.length / imagesPage)}
                                color="primary"
                                page={currentPage}
                                onChange={handlePageChange}
                            />
                        </Stack>
                    </>
                )}
            </div>
            {createPortal(
            <>
            {!tripOpen && !finderOpen && (
                <button
                    type="button"
                    className="time-launcher"
                    aria-expanded="false"
                    aria-controls="birth-finder"
                    onClick={() => setFinderOpen(true)}
                >
                    <img src="../../assets/Images/pages/mars/alien-peace.png" alt="" />
                    <span>¡Viaja!</span>
                </button>
            )}
            {!tripOpen && finderOpen && (
            <aside id="birth-finder" className="time-dock" aria-label="Busca la foto del día en que naciste">
                <button type="button" className="time-dock__close" onClick={() => setFinderOpen(false)} aria-label="Cerrar buscador">×</button>
                <img
                    className="time-dock__alien"
                    src="../../assets/Images/pages/mars/alien-peace.png"
                    alt=""
                />
                <form className="time-dock__form" onSubmit={searchByBirthDate} noValidate>
                    <p className="time-dock__title">¿Qué había en el cielo el día que naciste?</p>
                    <label htmlFor="birth-date">
                        Tu fecha
                        <input
                            id="birth-date"
                            type="date"
                            min={APOD_FIRST_DATE}
                            max={maxDate}
                            value={birthDate}
                            onChange={(event) => setBirthDate(event.target.value)}
                            required
                        />
                    </label>
                    <button type="submit" className="btn-primary time-dock__go" disabled={searching}>
                        ¡Viajar!
                    </button>
                    {searchMessage && (
                        <p className="time-dock__message" role="status">{searchMessage}</p>
                    )}
                </form>
            </aside>
            )}
            {tripOpen && (
                <div className={`time-trip${searching ? "" : " time-trip--landed"}`} role="dialog" aria-modal="true" aria-labelledby="time-trip-title">
                    <img
                        className="time-trip__pilot"
                        src="../../assets/Images/pages/mars/alien-astronaut.png"
                        alt=""
                    />
                    <img
                        className="time-trip__friend"
                        src="../../assets/Images/Astronauta.svg"
                        alt=""
                    />
                    {searching && (
                        <p id="time-trip-title" className="time-trip__headline" role="status">¡Un viaje al pasado!</p>
                    )}
                    {!searching && searchResult && (
                        <div className="time-trip__landed">
                            <p id="time-trip-title" className="time-trip__headline">¡Llegamos!</p>
                            <img src={searchResult.image} alt={searchResult.alt} className="time-trip__photo" />
                            <p className="time-trip__caption">{searchResult.title}</p>
                            <p className="time-trip__date">{formatDate(searchResult.date)}</p>
                            <div className="time-trip__actions">
                                <button type="button" className="btn-primary" onClick={() => setSearchOpen(true)}>Ver más</button>
                                <button type="button" className="btn-primary" onClick={() => setTripOpen(false)}>¡Qué chévere!</button>
                            </div>
                        </div>
                    )}
                    {!searching && !searchResult && (
                        <div className="time-trip__landed">
                            <p id="time-trip-title" className="time-trip__headline">{searchMessage}</p>
                            <button type="button" className="btn-primary" onClick={() => setTripOpen(false)}>Probar otra fecha</button>
                        </div>
                    )}
                </div>
            )}
            {searchResult && (
                <CustomModal open={searchOpen} handleClose={() => setSearchOpen(false)}>
                    <div className="gallery__stars-modal">
                        <Typography variant="h5" fontWeight="bold" gutterBottom color="black">{searchResult.title}</Typography>
                        <img src={searchResult.image} alt={searchResult.alt} className="modal__photo" />
                        <Typography variant="body2" color="text.secondary">{formatDate(searchResult.date)}</Typography>
                        <Typography className="gallery__stars-copy" variant="body1" color="black">{searchResult.explanation}</Typography>
                        {searchResult.credit && (
                            <Typography variant="body2" color="text.primary">Crédito: {searchResult.credit}</Typography>
                        )}
                    </div>
                </CustomModal>
            )}
            </>,
            document.body
            )}
        </div>
    );
};

export default StarsGallery;
