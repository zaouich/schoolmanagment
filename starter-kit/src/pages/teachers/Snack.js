import { Alert, Snackbar } from '@mui/material'

const Snack = ({ open, setOpen, snackType, snackMessage }) => {
  const handleClose = (event, reason) => {
    if (reason === 'clickaway') {
      return
    }
    setOpen(false)
  }

  return (
    <>
      <Snackbar
        open={open}
        autoHideDuration={4000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'mid' }}
      >
        <Alert variant='filled' onClose={handleClose} severity={snackType == 'success' ? 'success' : 'error'}>
          {snackMessage}
        </Alert>
      </Snackbar>
    </>
  )
}

export default Snack
