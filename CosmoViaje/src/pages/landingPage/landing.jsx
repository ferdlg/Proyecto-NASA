import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../assets/styles/pages/_landingPage.css'
import ButtonNasa from '../../components/landingPage/ButtonNasa';
import Cloud from '../../components/landingPage/Cloud';
import HeaderNasa from '../../components/landingPage/HeaderNasa';
import RocketNasa from '../../components/landingPage/RocketNasa';
import BasicCard from '../../components/landingPage/card';
import LaunchOverlay from '../../components/landingPage/LaunchOverlay';

const Landing = () => {
  const navigate = useNavigate();
  const [destination, setDestination] = useState(null);
  const [cruising, setCruising] = useState(false);
  const [launched, setLaunched] = useState(false);
  const [zooming, setZooming] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const explore = (path) => {
    if (destination || cruising) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      navigate(path);
      return;
    }
    setDestination(path);
  };

  const launch = () => {
    if (destination || cruising) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      setLaunched(true);
      return;
    }
    setCruising(true);
  };

  const onClimb = useCallback(() => {
    setLaunched(true);
  }, []);

  const onZoomStart = useCallback(() => {
    setZooming(true);
  }, []);

  const onZoomEnd = useCallback(() => {
    if (destination) navigate(destination);
  }, [destination, navigate]);

  const onCruiseEnd = useCallback(() => {
    setCruising(false);
  }, []);

  return (
    <div className={`landing${destination ? ' landing--flying' : ''}${cruising ? ' landing--cruise' : ''}${launched ? ' landing--launched' : ''}`}>
      <div className='landing__header'>
        <HeaderNasa></HeaderNasa>
        <ButtonNasa onLaunch={launch}></ButtonNasa>
      </div>
      <div className='landing__rocket'>
        <RocketNasa
          mode={destination ? 'explore' : cruising ? 'cruise' : null}
          onZoomStart={onZoomStart}
          onZoomEnd={onZoomEnd}
          onCruiseEnd={onCruiseEnd}
          onClimb={onClimb}
        ></RocketNasa>
      </div>
      <div className='landing__cloud'>
        <Cloud launch={cruising}></Cloud>
      </div>
      <div className='landing__sections' id='landing__sections' aria-hidden={launched ? undefined : true}>
        <BasicCard name={'Exoplanetas'} description={'El viaje por los planetas extrasolares comienza aquí.'} path={'/Exoplanets'} onExplore={explore} riseDelay={0} tone="exoplanets" revealed={launched}></BasicCard>
        <BasicCard name={'Marte'} description={'Echa un vistazo a las imágenes tomadas en Marte.'} path={'/Mars'} riseDelay={140} disabled revealed={launched}></BasicCard>
        <BasicCard name={'Estrellas'} description={'Cada día una foto del cielo: nebulosas, galaxias y estrellas.'} path={'/Estrellas'} onExplore={explore} riseDelay={280} tone="stars" revealed={launched}></BasicCard>
        <BasicCard name={'Mi casa 🌎'} description={'Mira la Tierra entera, con océanos, nubes y continentes.'} path={'/Mi-casa'} onExplore={explore} riseDelay={420} tone="earth" revealed={launched}></BasicCard>
      </div>
      {zooming && <LaunchOverlay />}
      {cruising && <LaunchOverlay cruise />}
    </div>
  );
};

export default Landing;
