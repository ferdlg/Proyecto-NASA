import Subtitle from "../../components/utils/subtitle";
import Title from "../../components/utils/title";
import ButtonBack from "../../components/ButtonBack/button";
import TravelLink from "../../components/TravelLink/TravelLink";
import "../../assets/styles/pages/_stars.css";
import "../../assets/styles/pages/_arrive.css";

const StarsPage = () => {
    return (
        <div className="page__stars place-arrive" data-place>
            <div className="page__stars-title">
                <Title text={"BIENVENIDX AL CIELO DE LAS ESTRELLAS"}></Title>
            </div>
            <div className="page__stars-subtitle">
                <Subtitle text={"Cada día la NASA elige una foto del universo: nebulosas, galaxias, cúmulos y el Sol. Aquí están las más recientes."}></Subtitle>
            </div>
            <div className="page__stars-btn">
                <TravelLink to="/Estrellas-galeria" className="btn-primary">Explorar</TravelLink>
                <ButtonBack></ButtonBack>
            </div>
            <div className="page__stars-images">
                <img src="../../assets/Images/Astronauta.svg" alt="" className="page__stars-astronaut" />
                <img src="../../assets/Images/Astronauta.svg" alt="" className="page__stars-astronaut page__stars-astronaut--flip" />
            </div>
        </div>
    );
};

export default StarsPage;
