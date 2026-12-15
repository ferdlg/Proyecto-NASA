import { Card, CardContent } from '@mui/material';
import '../../assets/styles/components/_cardData.css';

const DataCard = ({ children }) => {
  return(
    <Card className="styled-card">
      <CardContent >
        {children}
      </CardContent>
    </Card>
  )
};

export default DataCard;