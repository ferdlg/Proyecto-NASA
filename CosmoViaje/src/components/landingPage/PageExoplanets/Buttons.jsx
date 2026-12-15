import TravelLink from '../../TravelLink/TravelLink';

function Buttons({ path2 }) {
  return (
    <div className="button-group">
      <TravelLink to={path2} className="btn-primary">Galería</TravelLink>
    </div>
  );
}

export default Buttons;
