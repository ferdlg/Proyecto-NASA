import Gallery from "../../components/gallery/gallery";
import Title from "../../components/utils/title";
import '../../assets/styles/pages/_galleryexoplanets.css';
import '../../assets/styles/pages/_arrive.css';
import { useDispatch } from "react-redux";
import { useCallback, useEffect, useState } from "react";
import { getExoplanetsMultimedia } from "../../redux/thunks/exoplanets/exoPlanetsThunk";
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import DataCard from "../../components/CardData/dataCard";
import Subtitle from "../../components/utils/subtitle";
import { Typography } from '@mui/material';
import CustomModal from '../../components/modal/CustomModal';
import ButtonBack from "../../components/ButtonBack/button";

const ExoplanetsGallery = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const [imagesPage] = useState(6);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const dispatch = useDispatch();
    const [data, setData] = useState([]);

    const lastImage = currentPage * imagesPage;
    const firstImage = lastImage - imagesPage;
    const pagination = data.slice(firstImage, lastImage);

    const handlePageChange = (event, value) => {
        setCurrentPage(value);
    };

    const [openIndex, setOpenIndex] = useState(null);
    const handleOpen = (index) => setOpenIndex(index);
    const handleClose = () => setOpenIndex(null);

    const loadPhotos = useCallback(async () => {
        setLoading(true);
        setError(false);
        const result = await dispatch(getExoplanetsMultimedia());
        if (getExoplanetsMultimedia.fulfilled.match(result)) {
            const dataExp = result.payload.data.collection.items.map(item => {
                const dataFields = item.data.map(dataItem => ({
                    id: dataItem.nasa_id,
                    title: dataItem.title,
                    description: dataItem.description,
                    creator: dataItem.secondary_creator
                }));
                const imageLink = item.links.map(link => link.href);
                return { dataFields, imageLink };
            });
            setData(dataExp);
            setLoading(false);
            console.log('Datos en el componente', dataExp);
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
        <div className="gallery__exoplanets place-arrive" data-place>
            <div className="gallery__exoplanets-title">
                <Title text={'BIENVENIDX A LA GALERÍA DE EXOPLANETAS'}></Title>
                <Subtitle text={'Disfruta las obras de arte del espacio!'}></Subtitle>
                <div className="button-row">
                    <ButtonBack />
                </div>
                <div className="gallery__exoplanets-img">
                    <img src="../../assets/Images/pages/exoplanets/astronautaArt.svg" alt="rovert-alien-svg" className="gallery__exoplanets-img-alien" />
                </div>
            </div>
            <div className="gallery__exoplanets__section-gallery">
                <div className="gallery__exoplanets-gallery">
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
                                {pagination.map((item, index) => (
                                    item.dataFields.map((dataItem) => (
                                        <DataCard key={dataItem.id}>
                                            <img src={item.imageLink[0]} alt={dataItem.title} className="cardData__img" />
                                            <button type="button" className="btn-primary" onClick={() => handleOpen(index)}>Ver más</button>
                                            <CustomModal open={openIndex === index} handleClose={handleClose}>
                                                <div style={{ justifyItems: 'center' }}>
                                                    <div style={{ justifyItems: 'center' }}>
                                                        <Typography variant="h5" fontWeight="bold" gutterBottom color="black">{dataItem.title}</Typography>
                                                    </div>
                                                    <div style={{ justifyItems: 'center' }}>
                                                        <img src={item.imageLink[0]} alt={dataItem.title} className="modal__photo" />
                                                    </div>
                                                    <div style={{ justifyItems: 'center', textAlign: 'center' }}>
                                                        <Typography variant="body1" gutterBottom color="black">{dataItem.description}</Typography>
                                                        <Typography variant="body2" color="text.primary">Creador: {dataItem.creator}</Typography>
                                                    </div>
                                                </div>
                                            </CustomModal>
                                        </DataCard>
                                    ))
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
            </div>
        </div>
    );
};

export default ExoplanetsGallery;
