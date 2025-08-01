// ** React Imports
import { Fragment, useState } from 'react'

// ** MUI Imports
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import DialogContentText from '@mui/material/DialogContentText'

import Icon from 'src/@core/components/icon'

const DialogAlert = ({ open, setOpenDialog, action, message }) => {
  return (
    <Dialog
      open={open}
      onClose={() => setOpenDialog(!open)}
      aria-labelledby='alert-dialog-title'
      aria-describedby='alert-dialog-description'
      PaperProps={{
        style: {
          padding: 10
        }
      }}
    >
      <DialogTitle id='alert-dialog-title'>Attention!</DialogTitle>
      <DialogContent>
        <DialogContentText id='alert-dialog-description'>{message}</DialogContentText>
      </DialogContent>
      <DialogActions className='dialog-actions-dense'>
        <Button variant='contained' color='secondary' onClick={() => setOpenDialog(false)}>
          Cancel
        </Button>
        <Button variant='contained' color='error' onClick={action} endIcon={<Icon icon='tabler:trash' />}>
          Yes
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DialogAlert
