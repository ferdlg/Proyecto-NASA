import Gallery from "../../components/gallery/gallery";
import Title from "../../components/utils/title";
import '../../assets/styles/pages/_galleryMars.css';
import '../../assets/styles/pages/_arrive.css';
import { useDispatch } from "react-redux";
import { useCallback, useEffect, useState } from "react";
import { getMarsRoverPhotos } from "../../redux/thunks/mars/marsThunk";
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import DataCard from "../../components/CardData/dataCard";
import CustomModal from '../../components/modal/CustomModal';
import ButtonBack from "../../components/ButtonBack/button";

const MarsGalley = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const [imagesPage] = useState(6);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const dispatch = useDispatch();
    const [data, setData] = useState([]);
    const photos = data.flatMap((array) => array.photos);

    const lastImage = currentPage * imagesPage;
    const firstImage = lastImage - imagesPage;
    const pagination = photos.slice(firstImage, lastImage);

    const handlePageChange = (event, value) => {
        setCurrentPage(value);
    };

    const [openIndex, setOpenIndex] = useState(null);
    const handleOpen = (index) => setOpenIndex(index);
    const handleClose = () => setOpenIndex(null);

    const loadPhotos = useCallback(async () => {
        setLoading(true);
        setError(false);
        const result = await dispatch(getMarsRoverPhotos());
        if (getMarsRoverPhotos.fulfilled.match(result)) {
            setData(result.payload);
            setLoading(false);
            console.log('Datos en el componente', result.payload);
        } else {
            setError(true);
            setLoading(false);
            console.error("Error al obtener los datos", result.error);
        }
    }, [dispatch]);

    useEffect(() => {
        loadPhotos();
    }, [loadPhotos]);

    return (
        <div className="gallery__mars place-arrive" data-place>
            <div className="gallery__mars-title">
                <Title text={'BIENVENIDX A LA GALERÍA DE MARTE'}></Title>
                <div className="button-row">
                    <ButtonBack />
                </div>
            </div>
            <div className="gallery__mars__section-gallery">
                <div className="gallery__mars-img">
                    <img src="../../assets/Images/pages/mars/rovert-alien.svg" alt="rovert-alien-svg" className="gallery__mars-img-alien" />
                </div>
                <div className="gallery__mars-gallery">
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
                    {!loading && !error && (
                        <>
                            <Gallery>
                                {pagination.map((photo, index) => (
                                    <DataCard key={photo.id}>
                                        <img src={photo.img_src} alt={`photo ${photo.id}`} className="cardData__img" />
                                        <button type="button" className="btn-primary" onClick={() => handleOpen(index)}>Ver más</button>
                                        <CustomModal open={openIndex === index} handleClose={handleClose}>
                                            <div style={{ justifyItems: 'center' }}>
                                                <div style={{ justifyItems: 'center' }}>
                                                    <img src={photo.img_src} alt={`photo ${photo.id}`} className="modal__photo" />
                                                </div>
                                            </div>
                                        </CustomModal>
                                    </DataCard>
                                ))}
                            </Gallery>
                            <Stack spacing={2} direction="row" justifyContent="center" sx={{ mt: 4 }}>
                                <Pagination
                                    count={Math.ceil(photos.length / imagesPage)}
                                    color="primary"
                                    page={currentPage}
                                    onChange={handlePageChange}
                                />
                            </Stack>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MarsGalley;
