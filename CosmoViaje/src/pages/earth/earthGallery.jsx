import Gallery from "../../components/gallery/gallery";
import Title from "../../components/utils/title";
import Subtitle from "../../components/utils/subtitle";
import "../../assets/styles/pages/_galleryEarth.css";
import "../../assets/styles/pages/_galleryStars.css";
import "../../assets/styles/pages/_arrive.css";
import { createPortal } from "react-dom";
import { useDispatch } from "react-redux";
import { useCallback, useEffect, useRef, useState } from "react";
import { getEarthByDate, getEarthDates } from "../../redux/thunks/earth/earthThunk";
import Stack from "@mui/material/Stack";
import Pagination from "@mui/material/Pagination";
import DataCard from "../../components/CardData/dataCard";
import { Typography } from "@mui/material";
import CustomModal from "../../components/modal/CustomModal";
import ButtonBack from "../../components/ButtonBack/button";

const PAGE_SIZE = 6;
const DAYS_PER_BATCH = 6;
const EARTH_FIRST_DATE = "2015-06-13";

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

const lookAt = (lat, lon) => {
    if (typeof lat !== "number" || typeof lon !== "number") {
        return "La cámara miraba hacia la Tierra.";
    }
    const latSide = lat >= 0 ? "norte" : "sur";
    const lonSide = lon >= 0 ? "este" : "oeste";
    return `La cámara miraba un punto a ${Math.abs(Math.round(lat))}° al ${latSide} y ${Math.abs(Math.round(lon))}° al ${lonSide}.`;
};

const EarthDetails = ({ photo }) => (
    <div className="gallery__earth-modal">
        <Typography variant="h5" fontWeight="bold" gutterBottom color="black">Vista de las {photo.time}</Typography>
        <img src={photo.image} alt={`La Tierra el ${formatDate(photo.date)} a las ${photo.time}`} className="modal__photo" />
        <Typography variant="body2" color="text.secondary">{formatDate(photo.date)}</Typography>
        <Typography variant="body1" color="black">{lookAt(photo.lat, photo.lon)}</Typography>
        <Typography variant="body1" color="black">
            La tomó la cámara EPIC del satélite DSCOVR, a más de un millón de kilómetros. Desde ahí se ve la Tierra completa, con océanos, nubes y continentes.
        </Typography>
        <Typography variant="body2" color="text.primary">Crédito: NASA / NOAA</Typography>
    </div>
);

const EarthGallery = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState(false);
    const [dates, setDates] = useState([]);
    const [photos, setPhotos] = useState([]);
    const [loadedDays, setLoadedDays] = useState(0);
    const [note, setNote] = useState("");
    const [openId, setOpenId] = useState(null);
    const [birthDate, setBirthDate] = useState("");
    const [searching, setSearching] = useState(false);
    const [tripOpen, setTripOpen] = useState(false);
    const [searchMessage, setSearchMessage] = useState("");
    const [searchResult, setSearchResult] = useState(null);
    const [searchOpen, setSearchOpen] = useState(false);
    const [finderOpen, setFinderOpen] = useState(false);
    const loadingMoreRef = useRef(false);
    const dispatch = useDispatch();

    const oldest = dates[dates.length - 1] || EARTH_FIRST_DATE;
    const newest = dates[0] || todayIso();
    const lastImage = currentPage * PAGE_SIZE;
    const firstImage = lastImage - PAGE_SIZE;
    const pagination = photos.slice(firstImage, lastImage);
    const selected = photos.find((photo) => photo.id === openId) ?? null;
    const hasOlderDays = loadedDays < dates.length;
    const pageCount = Math.max(1, Math.ceil(photos.length / PAGE_SIZE));
    const subtitle = oldest
        ? `Todas las fotos, de la más nueva a la más antigua. El archivo empieza el ${formatDate(oldest)}.`
        : "Las fotos de nuestro planeta, tomadas por el satélite DSCOVR.";

    const picturesFor = useCallback(async (isoDates) => {
        const results = await Promise.all(isoDates.map((isoDate) => dispatch(getEarthByDate(isoDate))));
        const failedAll = results.length > 0 && results.every((result) => getEarthByDate.rejected.match(result));
        const pictures = results.flatMap((result) => (
            getEarthByDate.fulfilled.match(result) ? result.payload : []
        ));
        return { failedAll, pictures };
    }, [dispatch]);

    const loadPhotos = useCallback(async () => {
        setLoading(true);
        setError(false);
        setNote("");
        setOpenId(null);
        setCurrentPage(1);
        const datesResult = await dispatch(getEarthDates());
        if (!getEarthDates.fulfilled.match(datesResult) || datesResult.payload.length === 0) {
            setError(true);
            setLoading(false);
            return;
        }
        const newestFirst = [...datesResult.payload].reverse();
        const firstDays = newestFirst.slice(0, DAYS_PER_BATCH);
        const { failedAll, pictures } = await picturesFor(firstDays);
        if (failedAll || pictures.length === 0) {
            setError(true);
            setLoading(false);
            return;
        }
        setDates(newestFirst);
        setPhotos(pictures);
        setLoadedDays(firstDays.length);
        setLoading(false);
    }, [dispatch, picturesFor]);

    useEffect(() => {
        loadPhotos();
    }, [loadPhotos]);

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

    const loadOlderDays = async () => {
        if (loadingMoreRef.current || loadedDays >= dates.length) return;
        loadingMoreRef.current = true;
        setLoadingMore(true);
        setNote("");
        const nextDays = dates.slice(loadedDays, loadedDays + DAYS_PER_BATCH);
        const { failedAll, pictures } = await picturesFor(nextDays);
        if (failedAll || pictures.length === 0) {
            setNote(failedAll
                ? "Esos días no se pudieron cargar. Intenta otra vez."
                : "Esos días no tienen foto. Sigue con días anteriores.");
            if (!failedAll) setLoadedDays(loadedDays + nextDays.length);
            loadingMoreRef.current = false;
            setLoadingMore(false);
            return;
        }
        const nextPage = Math.floor(photos.length / PAGE_SIZE) + 1;
        setPhotos((current) => [...current, ...pictures]);
        setLoadedDays(loadedDays + nextDays.length);
        setCurrentPage(nextPage);
        setOpenId(null);
        loadingMoreRef.current = false;
        setLoadingMore(false);
        document.querySelector(".gallery__earth-gallery")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const searchByBirthDate = async (event) => {
        event.preventDefault();
        setSearchOpen(false);
        setSearchResult(null);

        if (!birthDate) {
            setSearchMessage("Elige el día en que naciste.");
            return;
        }
        if (birthDate < oldest) {
            setSearchMessage(`Ese día todavía no había foto. La primera es del ${formatDate(oldest)}.`);
            return;
        }
        if (birthDate > newest) {
            setSearchMessage("Ese día todavía no llega. Elige uno que ya pasó.");
            return;
        }

        setTripOpen(true);
        setFinderOpen(false);
        setSearching(true);
        setSearchMessage("");
        const minWait = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 400 : 2200;
        const [{ failedAll, pictures }] = await Promise.all([
            picturesFor([birthDate]),
            new Promise((resolve) => setTimeout(resolve, minWait)),
        ]);
        if (failedAll) {
            setSearchMessage("Ups, el viaje se detuvo. Inténtalo otra vez.");
        } else if (pictures.length === 0) {
            setSearchMessage("Ese día no hay foto. Prueba con otro.");
        } else {
            setSearchResult(pictures[0]);
        }
        setSearching(false);
    };

    return (
        <div className="gallery__earth place-arrive" data-place>
            <div className="gallery__earth-title">
                <Title text={"LA TIERRA DESDE EL ESPACIO"}></Title>
                <Subtitle text={subtitle}></Subtitle>
                <div className="button-row">
                    <ButtonBack />
                </div>
            </div>
            <div className="gallery__earth-gallery">
                {searchResult && (
                    <div className="gallery__earth-result">
                        <DataCard>
                            <img src={searchResult.image} alt={`La Tierra el ${formatDate(searchResult.date)} a las ${searchResult.time}`} className="cardData__img" />
                            <Typography variant="subtitle1" fontWeight="bold" color="black">Vista de las {searchResult.time}</Typography>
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
                        <p>No se pudieron cargar las fotos de la Tierra. Vuelve a intentar.</p>
                        <button type="button" className="btn-primary" onClick={loadPhotos}>Volver a intentar</button>
                    </div>
                )}
                {!loading && !error && (
                    <>
                        <Gallery>
                            {pagination.map((photo) => (
                                <DataCard key={photo.id}>
                                    <img src={photo.image} alt={`La Tierra el ${formatDate(photo.date)} a las ${photo.time}`} className="cardData__img" />
                                    <Typography variant="subtitle1" fontWeight="bold" color="black">Vista de las {photo.time}</Typography>
                                    <Typography variant="body2" color="text.secondary">{formatDate(photo.date)}</Typography>
                                    <button type="button" className="btn-primary" onClick={() => setOpenId(photo.id)}>Ver más</button>
                                </DataCard>
                            ))}
                        </Gallery>
                        {pageCount > 1 && (
                            <Stack spacing={2} direction="row" justifyContent="center" sx={{ mt: 4 }}>
                                <Pagination
                                    count={pageCount}
                                    color="primary"
                                    page={currentPage}
                                    onChange={(event, value) => setCurrentPage(value)}
                                />
                            </Stack>
                        )}
                        <div className="gallery__earth-more">
                            {hasOlderDays && (
                                <button type="button" className="btn-primary" onClick={loadOlderDays} disabled={loadingMore}>
                                    {loadingMore ? "Buscando más días…" : "Ver días anteriores"}
                                </button>
                            )}
                            {!hasOlderDays && dates.length > 0 && (
                                <p className="gallery__earth-note">Ya están todos los días.</p>
                            )}
                            {note && <p className="gallery__earth-note">{note}</p>}
                        </div>
                    </>
                )}
            </div>
            {selected && (
                <CustomModal open={Boolean(selected)} handleClose={() => setOpenId(null)}>
                    <EarthDetails photo={selected} />
                </CustomModal>
            )}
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
                        <aside id="birth-finder" className="time-dock" aria-label="Busca la foto de la Tierra del día en que naciste">
                            <button type="button" className="time-dock__close" onClick={() => setFinderOpen(false)} aria-label="Cerrar buscador">×</button>
                            <img
                                className="time-dock__alien"
                                src="../../assets/Images/pages/mars/alien-peace.png"
                                alt=""
                            />
                            <form className="time-dock__form" onSubmit={searchByBirthDate} noValidate>
                                <p className="time-dock__title">¿Cómo se veía la Tierra el día que naciste?</p>
                                <label htmlFor="birth-date">
                                    Tu fecha
                                    <input
                                        id="birth-date"
                                        type="date"
                                        min={oldest}
                                        max={newest}
                                        value={birthDate}
                                        onChange={(event) => setBirthDate(event.target.value)}
                                        required
                                    />
                                </label>
                                <button type="submit" className="btn-primary time-dock__go" disabled={searching}>
                                    ¡Viajar!
                                </button>
                                {searchMessage && !tripOpen && (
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
                                    <img src={searchResult.image} alt={`La Tierra el ${formatDate(searchResult.date)}`} className="time-trip__photo" />
                                    <p className="time-trip__caption">Vista de las {searchResult.time}</p>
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
                            <EarthDetails photo={searchResult} />
                        </CustomModal>
                    )}
                </>,
                document.body
            )}
        </div>
    );
};

export default EarthGallery;
