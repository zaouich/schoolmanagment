import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  value: []
}

export const classesSlice = createSlice({
  name: 'classes',
  initialState,
  reducers: {
    signClasses: (state, action) => {
      state.value = action.payload
    }
  }
})

// Action creators are generated for each case reducer function
export const { signClasses } = classesSlice.actions

export default classesSlice.reducer
