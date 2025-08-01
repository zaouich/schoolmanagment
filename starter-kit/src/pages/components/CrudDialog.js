import * as React from 'react'

// dialog imports
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import { useTheme } from '@mui/material/styles'

// form imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import CardHeader from '@mui/material/CardHeader'
import IconButton from '@mui/material/IconButton'
import CardContent from '@mui/material/CardContent'
import InputAdornment from '@mui/material/InputAdornment'
import CustomTextField from 'src/@core/components/mui/text-field'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import Icon from 'src/@core/components/icon'
import { MenuItem } from '@mui/material'
import axios from 'axios'
import Cookies from 'js-cookie'

// start component
const CrudDialog = props => {
  var data = props.form

  // fill default values
  const [defaultValues, setDefaultValues] = React.useState({})

  // handle open and close

  const handleClose = () => {
    props.setOpen(false)
  }

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues,
    mode: 'onChange'
  })

  React.useEffect(() => {
    console.log(process.env.NEXT_PUBLIC_BACKEND_URL)
  }, [])

  return (
    <>
      <Dialog open={props.open} scroll='body' fullWidth onClose={handleClose} aria-labelledby='responsive-dialog-title'>
        <DialogContent>
          <Card>
            <CardContent>
              <form
                onSubmit={handleSubmit(data => {
                  ////
                  var formData = new FormData()

                  props.form.form.map(item => {
                    var key = item.name
                    var value = data[item.name]

                    if (item.type !== 'file' || (item.type === 'file' && value)) {
                      formData.append(key, value)
                    }
                  })
                  formData.append('year_id', Cookies.get('SelectedYear'))

                  // send the request to the server
                  const axiosConfig = {
                    url: props.form.actionRoute,
                    method: props.form.actionMethod,
                    data: formData,
                    params: props.form.query,
                    headers: {
                      'Content-Type': 'multipart/form-data',
                      Authorization: `Bearer ${Cookies.get('AccessToken')}`
                    }
                  }
                  axios(axiosConfig)
                    .then(response => {
                      if (props.form.action === 'add') {
                        toast.success('The item has been added successfully')
                        props.setNewAddedData([...[], response.data])
                        props.setMessage('item has been updated successfully')
                      } else if (props.form.action === 'edit') {
                        props.setNewUpdatedData([...[], response.data])
                        props.setMessage('item has been updated successfully')
                      }
                      props.setMessageType('success')
                      handleClose()
                    })
                    .catch(error => {
                      props.setMessageType('error')
                      props.setMessage(error.response.data.message)
                    })
                })}
              >
                <Grid container spacing={5}>
                  {data.form?.map((item, index) => {
                    const validations = item.validation.split('|')
                    const rules_ = {}

                    if (validations.find(rule => rule.startsWith('required'))) {
                      rules_.required = `${item.label} is required`
                    }

                    const minRule = validations.find(rule => rule.startsWith('min:'))
                    if (minRule) {
                      const min = minRule.split(':')[1]
                      rules_.minLength = {
                        value: min,
                        message: `${item.label} must be at least ${min} characters long`
                      }
                    }

                    const maxRule = validations.find(rule => rule.startsWith('max:'))
                    if (maxRule) {
                      const max = maxRule.split(':')[1]
                      rules_.maxLength = {
                        value: max,
                        message: `${item.label} must not exceed ${max} characters`
                      }
                    }

                    // check if email
                    if (validations.includes('email')) {
                      ;(rules_.email = true),
                        (rules_.pattern = {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i,
                          message: 'Invalid email address'
                        })
                    }

                    // check if select or not
                    if (item.type === 'select') {
                      return (
                        <Grid item xs={12} key={index}>
                          <Controller
                            name={item.name}
                            control={control}
                            rules={rules_}
                            defaultValue={item.value || ''}
                            render={({ field: { value, onChange } }) => (
                              <CustomTextField
                                fullWidth
                                select
                                label={item.label}
                                value={value}
                                onChange={onChange}
                                error={Boolean(errors[item.name])}
                                aria-describedby={`validation-async-${item.name}`}
                                {...(errors[item.name] && { helperText: errors[item.name].message })}
                              >
                                {item.options.map((option, index) => (
                                  <MenuItem key={index} value={option.value}>
                                    {option.label}
                                  </MenuItem>
                                ))}
                              </CustomTextField>
                            )}
                          />
                        </Grid>
                      )
                    } else if (item.type === 'file') {
                      return (
                        <Grid item xs={12} key={index}>
                          <Controller
                            key={index}
                            name={item.name}
                            control={control}
                            rules={rules_}
                            render={({ field: { value, onChange } }) => (
                              <CustomTextField
                                fullWidth
                                sx={{ mb: 4 }}
                                label='photo'
                                type='file'
                                accept='image/*'
                                onChange={e => onChange(e.target.files[0])}
                                error={Boolean(errors.photo)}
                                {...(errors.photo && { helperText: errors.photo.message })}
                              />
                            )}
                          />
                        </Grid>
                      )
                    } else {
                      return (
                        <Grid item xs={12} key={index}>
                          <Controller
                            name={item.name}
                            control={control}
                            rules={rules_}
                            defaultValue={item.value || ''}
                            render={({ field: { value, onChange } }) => (
                              <CustomTextField
                                fullWidth
                                type={item.type}
                                value={value}
                                label={item.label}
                                onChange={onChange}
                                error={Boolean(errors[item.name])}
                                aria-describedby={`validation-async-${item.name}`}
                                {...(errors[item.name] && { helperText: errors[item.name].message })}
                              />
                            )}
                          />
                        </Grid>
                      )
                    }
                  })}
                  <Grid item xs={12}>
                    <Button type='submit' variant='contained'>
                      Submit
                    </Button>
                  </Grid>
                </Grid>
              </form>
            </CardContent>
          </Card>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} style={{ backgroundColor: '#e57373', color: 'white' }} autoFocus>
            cancel
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default CrudDialog
