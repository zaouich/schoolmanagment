import styled from '@emotion/styled'
import { Icon } from '@iconify/react'
import {
  Button,
  Card,
  CardHeader,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  IconButton,
  Typography
} from '@mui/material'
import axios from 'axios'
import Cookies from 'js-cookie'
import { useRouter } from 'next/router'

const { DataGrid } = require('@mui/x-data-grid')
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

const StudentMarks = () => {
  console.log('xxxxxxxxxxx', Cookies.get('userInfos'))

  //  ! errors :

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
  const [studentId, setStudentId] = useState(null)

  const [loading, setLoading] = useState(true)

  const [marks, setMarks] = useState([])
  const [s1Columns, setS1Columns] = useState([])
  const [s2Columns, setS2Columns] = useState([])
  const [s1Rows, setS1Rows] = useState([])
  const [s2Rows, setS2Rows] = useState([])

  useEffect(() => {
    const infosConfig = {
      url: `${serverSideUrl}/users`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${AccessToken}`
      },
      params: {
        app_year: Cookies.get('SelectedYear')
      }
    }
    axios(infosConfig)
      .then(res => {
        const marksConfig = {
          url: `${serverSideUrl}/studentMarks`,
          method: 'GET',
          headers: {
            Authorization: `Bearer ${AccessToken}`
          },
          params: {
            student_id: res.data.student.id,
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
      })
      .catch(err => console.log(err))
  }, [useRouter()])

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
          flex: 0.1
        },
        {
          field: 'coefficient',
          headerName: 'Coefficient',
          flex: 0.1
        },

        ...Array.from({ length: S1maxMarks }, (_, i) => ({
          field: `mark${i + 1}`,
          headerName: `Mark ${i + 1}`,
          flex: 0.1
        }))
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
        }))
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
      <Card>
        <CardHeader title='You marks in both semesters' />
        <Typography variant='h6' sx={{ mb: 3 }} mt={4} ml={4}>
          semester 1
        </Typography>
        <DataGrid
          localeText={{ noRowsLabel: 'No marks yet' }}
          loading={loading}
          disableSelectionOnClick
          hideFooter
          onCellEditStop={S1handleCellEditCommit}
          rows={s1Rows}
          columns={s1Columns}
          onSelectionModelChange={() => {}}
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
        <Divider sx={{ my: theme => `${theme.spacing(2)} !important` }} />
        <Typography variant='h6' sx={{ mb: 3 }} mt={6} ml={4}>
          semester 2
        </Typography>
        <DataGrid
          localeText={{ noRowsLabel: 'No marks yet' }}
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
      </Card>
    </>
  )
}

export default StudentMarks
