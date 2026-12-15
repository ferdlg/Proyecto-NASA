import { useEffect, useRef, useState } from 'react';
import { Modal, Button } from '@mui/material';
import '../../assets/styles/components/_modal.css';

const SHUT_MS = 520;

const CustomModal = ({ open, handleClose, children }) => {
  const [shutting, setShutting] = useState(false);
  const timer = useRef(0);
  const closing = useRef(false);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (open) {
      closing.current = false;
      setShutting(false);
    }
  }, [open]);

  const requestClose = () => {
    if (closing.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      handleClose();
      return;
    }
    closing.current = true;
    setShutting(true);
    timer.current = window.setTimeout(() => {
      closing.current = false;
      handleClose();
    }, SHUT_MS);
  };

  return (
    <Modal open={open} onClose={requestClose}>
      <div className={`modal__stage${shutting ? ' modal--shut' : ''}`} tabIndex={-1}>
        <div className="modal__lens" aria-hidden="true" />
        <div className="modal__container">
          <div className="modal__content-box">
            {children}
            <Button onClick={requestClose} className="modal__close-button" color="error" variant="contained">
              VOLVER A LA GALERÍA
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default CustomModal;
