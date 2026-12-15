import { Children, useEffect, useState } from 'react';
import ImageListItem from '@mui/material/ImageListItem';
import ImageList from '@mui/material/ImageList';

const columnCount = () => {
  const width = window.innerWidth;
  if (width < 768) return 1;
  if (width < 1024) return 2;
  return 3;
};

const Gallery = ({ children }) => {
  const [cols, setCols] = useState(columnCount);

  useEffect(() => {
    const onResize = () => setCols(columnCount());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <ImageList cols={cols} gap={16}>
      {Children.toArray(children).map((child, index) => (
        <ImageListItem key={child.key ?? index}>
          {child}
        </ImageListItem>
      ))}
    </ImageList>
  );
};

export default Gallery;
