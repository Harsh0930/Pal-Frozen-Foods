import React, { useState } from 'react';
import { IconButton, Snackbar, Slide, useMediaQuery } from '@mui/material';
import CheckCircleOutlineRounded from '@mui/icons-material/CheckCircleOutlineRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';

function SlideDown(props) {
  return <Slide {...props} direction="down" />;
}

export default function SubmissionToast({ message }) {
  const [open, setOpen] = useState(true);
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  return <Snackbar open={open} autoHideDuration={6500} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
    TransitionComponent={SlideDown} transitionDuration={reduceMotion ? 0 : { enter: 300, exit: 200 }}
    onClose={(_, reason) => { if (reason !== 'clickaway') setOpen(false); }}>
    <div className="submission-toast">
      <CheckCircleOutlineRounded aria-hidden="true" />
      <span role="status">{message}</span>
      <IconButton aria-label="Dismiss confirmation" size="small" color="inherit" onClick={() => setOpen(false)}>
        <CloseRounded fontSize="small" />
      </IconButton>
    </div>
  </Snackbar>;
}
