import { useForm } from 'react-hook-form'
import {
  Box,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material'
import { useState, useEffect } from 'react'

const BookcaseForm = ({ onSubmit, initialData }) => {
  const { register, handleSubmit } = useForm({
    defaultValues: initialData || { sections: [{ name: '', available: true }] },
  })
  const [sections, setSections] = useState(initialData?.sections || [{ name: '', available: true }])

  const handleAddSection = () => {
    setSections([...sections, { name: '', available: true }]) // Add a new section
  }

  const handleSectionChange = (index, field, value) => {
    const newSections = [...sections]
    newSections[index][field] = value
    setSections(newSections)
  }

  useEffect(() => {
    if (initialData) {
      setSections(initialData.sections || [{ name: '', available: true }])
    }
  }, [initialData])

  return (
    <Box component="form" onSubmit={handleSubmit((data) => onSubmit({ ...data, sections }))} sx={{ mt: 1 }}>
      <TextField
        margin="normal"
        required
        fullWidth
        label="Bookcase Name"
        {...register('name', { required: 'Bookcase name is required' })}
      />
      {sections.map((section, index) => (
        <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <TextField
            label="Section Name"
            value={section.name}
            onChange={(e) => handleSectionChange(index, 'name', e.target.value)}
            sx={{ mr: 2 }}
            required
          />
          <FormControl sx={{ minWidth: 120, mr: 2 }}>
            <InputLabel>Available</InputLabel>
            <Select
              value={section.available ? 'yes' : 'no'}
              onChange={(e) => handleSectionChange(index, 'available', e.target.value === 'yes')}
            >
              <MenuItem value="yes">Yes</MenuItem>
              <MenuItem value="no">No</MenuItem>
            </Select>
          </FormControl>
          <Button variant="outlined" onClick={handleAddSection}>
            Add Section
          </Button>
        </Box>
      ))}
      <Button type="submit" fullWidth variant="contained" sx={{ mt: 3, mb: 2 }}>
        Save Bookcase
      </Button>
    </Box>
  )
}

export default BookcaseForm 