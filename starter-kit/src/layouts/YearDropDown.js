// src/layouts/components/YearDropDown.js

import { Fragment, useEffect, useState } from 'react'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import IconButton from '@mui/material/IconButton'
import { useTranslation } from 'react-i18next'
import Icon from 'src/@core/components/icon'
import { cookies } from 'next/dist/client/components/headers'
import axios from 'axios'
import Cookies from 'js-cookie'
import { useDispatch, useSelector } from 'react-redux'
import { set } from 'nprogress'
import { setAppYear } from 'src/store/apps/year'
import { useRouter } from 'next/router'

const YearDropDown = ({ settings }) => {
  const router = useRouter()

  const [years, setYears] = useState([])

  const [selectedYear, setSelectedYear] = useState(Cookies.get('SelectedYear'))

  // ** State
  const [anchorEl, setAnchorEl] = useState(null)
  useEffect(() => {
    var axiosConfig = {
      method: 'get',
      url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/years`,
      headers: {
        Authorization: `Bearer ${Cookies.get('AccessToken')}`,
        'Content-Type': 'application/json'
      }
    }
    axios(axiosConfig)
      .then(response => {
        setYears(response.data)
        if (!Cookies.get('SelectedYear')) {
          const currentYear = response.data.find(year => year.is_current == 1)
          setSelectedYear(currentYear.id)
          Cookies.set('SelectedYear', currentYear.id)
        } else {
          setSelectedYear(Cookies.get('SelectedYear'))
        }
      })
      .catch(error => {
        console.log(error)
      })
  }, [])

  // ** Hook

  // ** Var
  const { layout } = settings

  const handleYearDropdownOpen = event => {
    setAnchorEl(event.currentTarget)
  }

  const handleYearDropdownClose = () => {
    setAnchorEl(null)
  }

  const handleYearItemClick = year => {
    handleYearDropdownClose()
    setSelectedYear(year.id)
    Cookies.set('SelectedYear', year.id)
    router.push(router.asPath)
  }

  return (
    <Fragment>
      <IconButton
        color='inherit'
        aria-haspopup='true'
        aria-controls='customized-menu'
        onClick={handleYearDropdownOpen}
        sx={layout === 'vertical' ? { mr: 0.75 } : { mx: 0.75 }}
      >
        <Icon icon='uiw:date' />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleYearDropdownClose}
        sx={{ '& .MuiMenu-paper': { mt: 4, minWidth: 130 } }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {years.map((year, i) => {
          return (
            <MenuItem
              key={i}
              sx={{ py: 2 }}
              selected={selectedYear == year.id}
              onClick={() => handleYearItemClick(year)}
            >
              {year.name}
            </MenuItem>
          )
        })}
      </Menu>
    </Fragment>
  )
}

export default YearDropDown
