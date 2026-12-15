import ButtonMars from "../../components/utils/button"
import Subtitle from "../../components/utils/subtitle"
import Title from "../../components/utils/title"
import "../../assets/styles/pages/_mars.css"
import "../../assets/styles/pages/_arrive.css"
import ButtonBack from "../../components/ButtonBack/button"


const MarsPage = ()=>{
    return(
        <div className="page__mars place-arrive" data-place>
            <div className="page__mars-background">
                <img src="../../assets/Images/pages/mars/fondo-paisaje-marte.png" alt="fondo-paisaje-marte" className="page__mars-background-img" />
            </div>
            <div className="page__mars-title">
                <Title text={'BIENVENIDX AL UNIVERSO DE MARTE'}></Title>
            </div>
            <div className="page__mars-subtitle">
                <Subtitle text={'Aquí encontrarás una increíble variedad de imágenes tomadas por el rover Curiosity de la NASA en su expedición a Marte. ¡Diviértete!'}></Subtitle>
            </div>
            <div className="page__mars-btn">
                <ButtonMars className="page__mars-btn-item"></ButtonMars>
                <ButtonBack className="page__mars-btn-item"></ButtonBack>
            </div>
            <div className="page_mars-images">
                <img src="../../assets/Images/pages/mars/alien-peace.png" alt="alien-peace" className="page_mars-images-peace" />
                <img src="../../assets/Images/pages/mars/alien-astronaut.png" alt="alien-astronaut" className="page_mars-images-atronaut"/>
            </div>
        </div>
    )
}
export default MarsPage;