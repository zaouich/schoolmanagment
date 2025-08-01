import React, { useState, useEffect, forwardRef } from 'react'
import Box from '@mui/material/Box'
import Dialog from '@mui/material/Dialog'
import { styled } from '@mui/material/styles'
import DialogContent from '@mui/material/DialogContent'
import IconButton from '@mui/material/IconButton'
import Fade from '@mui/material/Fade'
import Divider from '@mui/material/Divider'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import { Card, Typography, Grid } from '@mui/material'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

const Transition = forwardRef(function Transition(props, ref) {
  return <Fade ref={ref} {...props} />
})

const CustomCloseButton = styled(IconButton)(({ theme }) => ({
  top: 0,
  right: 0,
  color: 'grey.500',
  position: 'absolute',
  boxShadow: theme.shadows[2],
  transform: 'translate(10px, -10px)',
  borderRadius: theme.shape.borderRadius,
  backgroundColor: `${theme.palette.background.paper} !important`,
  transition: 'transform 0.25s ease-in-out, box-shadow 0.25s ease-in-out',
  '&:hover': {
    transform: 'translate(7px, -5px)'
  }
}))

const DetailsOfAbsences = props => {
  const absences = props.data.data?.absences || []

  return (
    <>
      <Dialog
        fullWidth
        open={props.show}
        maxWidth='md'
        scroll='body'
        TransitionComponent={Transition}
        onClose={props.handleClose}
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <DialogContent
          sx={{
            pb: theme => `${theme.spacing(8)} !important`,
            px: theme => [`${theme.spacing(5)} !important`, `${theme.spacing(15)} !important`],
            pt: theme => [`${theme.spacing(8)} !important`, `${theme.spacing(12.5)} !important`]
          }}
        >
          <CustomCloseButton onClick={props.handleClose}>
            <Icon icon='tabler:x' fontSize='1.25rem' />
          </CustomCloseButton>
          <Box sx={{ mb: 8, textAlign: 'center' }}>
            <Typography variant='h3' sx={{ mb: 3 }}>
              Details Absences
            </Typography>
          </Box>
          <Divider sx={{ mb: '40px !important' }} />
          <Card sx={{ mb: '30px !important', p: '20px', pb: '5px' }} variant='outlined'>
            <Grid container spacing={2} alignItems='center' sx={{ justifyContent: 'center' }}>
              <Grid item xs={12} sm={4}>
                <Typography
                  variant='h6'
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '15px' }}
                >
                  <Icon icon='eos-icons:storage-class' style={{ marginRight: '0.5rem' }} />
                  <b style={{ marginRight: '0.5rem' }}>Class : </b>
                  {props.data.data?.absences[0]?.classe?.name}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Typography
                  variant='h6'
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '15px' }}
                >
                  <Icon icon='uiw:date' style={{ marginRight: '0.5rem' }} />
                  <b style={{ marginRight: '0.5rem' }}>Date : </b>
                  {props.data.data?.date}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Typography
                  variant='h6'
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '15px' }}
                >
                  <Icon icon='mdi:fraction-one-half' style={{ marginRight: '0.5rem' }} />
                  <b style={{ marginRight: '0.5rem' }}>Semester : </b>
                  {props.data.data?.semester}
                </Typography>
              </Grid>
            </Grid>
          </Card>
          <Card variant='outlined'>
            <TableContainer>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Student</TableCell>
                    <TableCell>Time</TableCell>
                    <TableCell>Subject</TableCell>
                    <TableCell>Type</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {absences.length > 0 ? (
                    absences.map(e => (
                      <TableRow key={e.id}>
                        <TableCell>{e.student.user.firstName + ' ' + e.student.user.lastName}</TableCell>
                        <TableCell>{e.from + ' to ' + e.to}</TableCell>
                        <TableCell>{e.subject.name}</TableCell>
                        <TableCell>{e.is_justified == 1 ? 'justified' : e.type}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4}>No absences recorded.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DetailsOfAbsences
