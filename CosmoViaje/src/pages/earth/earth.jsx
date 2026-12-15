import Subtitle from "../../components/utils/subtitle";
import Title from "../../components/utils/title";
import ButtonBack from "../../components/ButtonBack/button";
import TravelLink from "../../components/TravelLink/TravelLink";
import "../../assets/styles/pages/_earth.css";
import "../../assets/styles/pages/_arrive.css";

const EarthPage = () => {
    return (
        <div className="page__earth place-arrive" data-place>
            <div className="page__earth-title">
                <Title text={"BIENVENIDX A TU CASA"}></Title>
            </div>
            <div className="page__earth-subtitle">
                <Subtitle text={"Un satélite muy lejos de aquí fotografía la Tierra entera. Se ven los océanos, las nubes y los continentes, el planeta donde vivimos."}></Subtitle>
            </div>
            <div className="page__earth-btn">
                <TravelLink to="/Mi-casa-galeria" className="btn-primary">Explorar</TravelLink>
                <ButtonBack></ButtonBack>
            </div>
            <div className="page__earth-images">
                <img src="../../assets/Images/pages/mars/earth.png" alt="La Tierra" className="page__earth-planet" />
            </div>
        </div>
    );
};

export default EarthPage;
