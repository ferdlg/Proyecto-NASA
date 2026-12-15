import '../../assets/styles/components/landingPage/core/_launch.css';

const LaunchOverlay = ({ cruise = false }) => (
  <div className={cruise ? 'launch-overlay launch-overlay--cruise' : 'launch-overlay'} role="presentation" />
);

export default LaunchOverlay;
