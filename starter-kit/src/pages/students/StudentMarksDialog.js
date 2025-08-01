import styled from '@emotion/styled'
import { Icon } from '@iconify/react'
import { Button, Card, CardHeader, Dialog, DialogActions, DialogContent, IconButton, Typography } from '@mui/material'
import axios from 'axios'
import Cookies from 'js-cookie'
import Snack from '../components/Snack'

const { DataGrid, GridToolbar } = require('@mui/x-data-grid')
const { useState, useEffect } = require('react')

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

const StudentMarksDialog = props => {
  //  ! errors :
  const [openSnackMessage, setOpenSnackMessage] = useState(false)
  const [snackType, setSnackType] = useState('success')
  const [snackMessage, setSnackMessage] = useState('success')

  /* 
  props.openMarksDialog.open
    props.openMarksDialog.studentId
  */
  const S2handleCellEditCommit = (params, event) => {
    console.log(marks)

    const field = params.field
    const level_subject_id = params.row.level_subject_id

    const toBeUpdated = marks.find(mark => mark.level_subject_id == level_subject_id)
    toBeUpdated.s2_marks[field] = event.target?.value

    // update the state
    setMarks(marks.map(n => (n.level_subject_id == level_subject_id ? toBeUpdated : n)))
    console.log(marks)
  }

  const S1handleCellEditCommit = (params, event) => {
    console.log(marks)

    const field = params.field
    const level_subject_id = params.row.level_subject_id

    const toBeUpdated = marks.find(mark => mark.level_subject_id == level_subject_id)
    toBeUpdated.s1_marks[field] = event.target?.value

    // update the state
    setMarks(marks.map(n => (n.level_subject_id == level_subject_id ? toBeUpdated : n)))
    console.log(marks)
  }

  /* general */
  const serverSideUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`
  const AccessToken = Cookies.get('AccessToken')

  const [loading, setLoading] = useState(true)

  const [marks, setMarks] = useState([])
  const [s1Columns, setS1Columns] = useState([])
  const [s2Columns, setS2Columns] = useState([])
  const [s1Rows, setS1Rows] = useState([])
  const [s2Rows, setS2Rows] = useState([])

  useEffect(() => {
    if (props.openMarksDialog.open) {
      const marksConfig = {
        url: `${serverSideUrl}/studentMarks`,
        method: 'GET',
        headers: {
          Authorization: `Bearer ${AccessToken}`
        },
        params: {
          student_id: props.openMarksDialog.studentId,
          year_id: Cookies.get('SelectedYear')
        }
      }
      axios(marksConfig)
        .then(res => {
          setMarks(res.data)
          console.log('lengthe', marks)
          setLoading(false)
        })
        .catch(err => {
          console.log(err)
          alert(err.response.data.message)
        })
    }
  }, [props.openMarksDialog])

  useEffect(() => {
    if (marks.length > 0) {
      const s1Marks = marks.map(mark => {
        return {
          subjectName: mark.subject_name,
          level_subject_id: mark.level_subject_id,
          coefficient: mark.coefficient,
          ...mark.s1_marks
        }
      })

      const s2Marks = marks.map(mark => {
        return {
          subjectName: mark.subject_name,
          level_subject_id: mark.level_subject_id,
          coefficient: mark.coefficient,
          ...mark.s2_marks
        }
      })

      //s1 data grid columns Mui
      const S1maxMarks = marks.reduce((max, mark) => Math.max(max, Object.keys(mark.s1_marks).length), 0)

      setS1Columns([
        {
          field: 'subjectName',
          headerName: 'Subject',
          flex: 0.1,
          editable: false
        },
        {
          field: 'coefficient',
          headerName: 'Coefficient',
          flex: 0.1,
          editable: false
        },

        ...Array.from({ length: S1maxMarks }, (_, i) => ({
          field: `mark${i + 1}`,
          headerName: `Mark ${i + 1}`,
          flex: 0.1,
          editable: true
        })),
        {
          field: 'totalMark',
          headerName: 'Total',
          flex: 0.1,
          editable: false,
          valueGetter: params => {
            let total = 0
            for (let i = 0; i < S2maxMarks; i++) {
              total += parseInt(params.row[`mark${i + 1}`] || 0)
            }

            return total / S2maxMarks
          }
        }
      ])
      const S2maxMarks = marks.reduce((max, mark) => Math.max(max, Object.keys(mark.s2_marks).length), 0)

      setS2Columns([
        {
          field: 'subjectName',
          headerName: 'Subject',
          flex: 0.1,
          editable: false
        },
        {
          field: 'coefficient',
          headerName: 'Coefficient',
          flex: 0.1,
          editable: false
        },

        ...Array.from({ length: S2maxMarks }, (_, i) => ({
          field: `mark${i + 1}`,
          headerName: `Mark ${i + 1}`,
          flex: 0.1,
          editable: true
        })),
        {
          field: 'totalMark',
          headerName: 'Total',
          flex: 0.1,
          editable: false,
          valueGetter: params => {
            let total = 0
            for (let i = 0; i < S2maxMarks; i++) {
              total += parseInt(params.row[`mark${i + 1}`] || 0)
            }

            return total / S2maxMarks
          }
        }
      ])

      setS1Rows(
        s1Marks.map((mark, index) => {
          return {
            id: index,
            ...mark
          }
        })
      )

      setS2Rows(
        s2Marks.map((mark, index) => {
          return {
            id: index,
            ...mark
          }
        })
      )
    }
  }, [marks])

  return (
    <>
      <Dialog
        fullWidth
        open={props.openMarksDialog.open}
        scroll='body'
        maxWidth='md'
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
        style={{ padding: '9px' }}
      >
        <DialogContent>
          <Card>
            <CardHeader title='Semester 1' />
            <DataGrid
              hideFooter
              loading={loading}
              disableSelectionOnClick
              hideFooterPagination
              onCellEditStop={S1handleCellEditCommit}
              rows={s1Rows}
              columns={s1Columns}
              autoHeight
              style={{ marginTop: '9px' }}
              isCellEditable={params => {
                if (params.field.startsWith('mark')) {
                  const markNumber = parseInt(params.field.replace('mark', ''))
                  const mark = marks.find(mark => mark.level_subject_id == params.row.level_subject_id)

                  return mark && markNumber <= Object.keys(mark.s1_marks).length
                }

                return true
              }}
              getCellClassName={params => {
                if (params.field.startsWith('mark')) {
                  const markNumber = parseInt(params.field.replace('mark', ''))
                  const mark = marks?.find(mark => mark.level_subject_id == params.row.level_subject_id)

                  return mark && markNumber <= Object.keys(mark.s1_marks).length ? 'editable-cell' : 'non-editable-cell'
                }

                return ''
              }}
            />
            <CardHeader title='Semester 2' />

            <DataGrid
              hideFooter
              loading={loading}
              disableSelectionOnClick
              hideFooterPagination
              onCellEditStop={S2handleCellEditCommit}
              rows={s2Rows}
              columns={s2Columns}
              autoHeight
              style={{ marginTop: '9px' }}
              isCellEditable={params => {
                if (params.field.startsWith('mark')) {
                  const markNumber = parseInt(params.field.replace('mark', ''))
                  const mark = marks.find(mark => mark.level_subject_id == params.row.level_subject_id)

                  return mark && markNumber <= Object.keys(mark.s2_marks).length
                }

                return true
              }}
              getCellClassName={params => {
                if (params.field.startsWith('mark')) {
                  const markNumber = parseInt(params.field.replace('mark', ''))
                  const mark = marks.find(mark => mark.level_subject_id == params.row.level_subject_id)

                  return mark && markNumber <= Object.keys(mark.s2_marks).length ? 'editable-cell' : 'non-editable-cell'
                }

                return ''
              }}
            />
            <DialogActions
              style={{
                marginTop: '9px'
              }}
            >
              <Button
                variant='contained'
                color='error'
                onClick={() => {
                  // clear the marks state

                  props.setOpenMarksDialog({
                    open: false,
                    studentId: null
                  })
                }}
              >
                Cancel
              </Button>
              <Button
                variant='contained'
                color='primary'
                onClick={() => {
                  // format the marks state to the request format
                  const formattedMarks = marks.map(mark => {
                    return {
                      year_id: Cookies.get('SelectedYear'),
                      level_subject_id: mark.level_subject_id,
                      student_id: props.openMarksDialog.studentId,
                      semester: 'first',
                      semester_one_marks: Object.values(mark.s1_marks),
                      semester_two_marks: Object.values(mark.s2_marks)
                    }
                  })
                  formattedMarks.forEach(mark => {
                    const config = {
                      url: `${serverSideUrl}/studentMarks`,
                      method: 'POST',
                      headers: {
                        Authorization: `Bearer ${AccessToken}`
                      },
                      data: mark
                    }
                    axios(config)
                      .then(res => {
                        console.log(res)
                        setOpenSnackMessage(true)
                        setSnackType('success')
                        setSnackMessage('Marks saved successfully')
                      })
                      .catch(err => {
                        console.log(err)
                        setOpenSnackMessage(true)
                        setSnackType('error')
                        setSnackMessage(err.response.data.message)
                      })
                  })
                }}
              >
                Save
              </Button>
              <CustomCloseButton
                onClick={() => {
                  // clear the marks state

                  props.setOpenMarksDialog({
                    open: false,
                    studentId: null
                  })
                }}
              >
                <Icon icon='tabler:x' fontSize='1.25rem' />
              </CustomCloseButton>
            </DialogActions>
          </Card>
        </DialogContent>
      </Dialog>
      <Snack open={openSnackMessage} setOpen={setOpenSnackMessage} snackType={snackType} snackMessage={snackMessage} />
    </>
  )
}

export default StudentMarksDialog
