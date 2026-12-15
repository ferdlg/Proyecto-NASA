import React, { useEffect, useRef } from 'react';
import '../../assets/styles/base/_index.css';
import '../../assets/styles/components/_space.css';
import { generateSpaceLayer } from '../../utils/StarrySpace'; 

const StarField = ({children}) => {
    const space1Ref = useRef(null);
    const space2Ref = useRef(null);
    const space3Ref = useRef(null);

    useEffect(() => {
        if (space1Ref.current && space2Ref.current && space3Ref.current) {
            generateSpaceLayer("1px", space1Ref.current, 400, "40s");
            generateSpaceLayer("2px", space2Ref.current, 200, "30s");
            generateSpaceLayer("4px", space3Ref.current, 50, "20s");
        } else {
            console.error("Una o mÃ¡s referencias de contenedor no encontradas.");
        }
    }, []);

    return (
        <div className="container">
            <div className="space space-1" ref={space1Ref}></div>
            <div className="space space-2" ref={space2Ref}></div>
            <div className="space space-3" ref={space3Ref}></div>
            <div className="main-content">
                {children}
                <footer className="site-footer">Desarrollado por Fernanda Pardo {new Date().getFullYear()}</footer>
            </div>
        </div>
    );
};

export default StarField;