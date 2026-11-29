// Fasalka ugu dambeeya waa qalin-jabis maamul ahaan: Final Exam score ma
// laha awood uu ku celiyo, sababtoo ah imtixaankaas dowladda ayaa qaadda.

jest.mock('../models', () => ({
  AcademicYear: { findOne: jest.fn() },
  Class: { find: jest.fn() },
  Section: { findById: jest.fn(), findOne: jest.fn() },
  Enrollment: { find: jest.fn(), create: jest.fn() },
  Exam: { findOne: jest.fn() },
  StudentExamResult: { findOne: jest.fn() },
  Student: { updateOne: jest.fn() },
  SchoolSettings: { updateOne: jest.fn() },
}))

const {
  AcademicYear,
  Class,
  Enrollment,
  Exam,
  StudentExamResult,
  Student,
  SchoolSettings,
} = require('../models')
const { run } = require('../controllers/promotionController')

const SCHOOL_ID = '65f000000000000000000001'
const FROM_YEAR_ID = '65f000000000000000000010'
const TO_YEAR_ID = '65f000000000000000000011'
const FINAL_CLASS_ID = '65f000000000000000000100'
const STUDENT_ID = '65f000000000000000000200'

const query = (value) => ({ sort: () => query(value), then: (resolve, reject) => Promise.resolve(value).then(resolve, reject) })

describe('promotion: final class graduation', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('graduates the final class without reading Final Exam marks or creating a next-year enrollment', async () => {
    const fromYear = { _id: FROM_YEAR_ID, label: '2025-2026', status: 'active', passMarkSnapshot: 50, save: jest.fn() }
    const toYear = { _id: TO_YEAR_ID, label: '2026-2027', status: 'upcoming', save: jest.fn() }
    const enrollment = { _id: '65f000000000000000000300', studentId: STUDENT_ID, classId: FINAL_CLASS_ID, status: 'active', save: jest.fn() }

    AcademicYear.findOne
      .mockResolvedValueOnce(fromYear)
      .mockResolvedValueOnce(toYear)
    Class.find.mockReturnValue(query([{ _id: FINAL_CLASS_ID, level: 12 }]))
    Exam.findOne.mockResolvedValue(null)
    Enrollment.find.mockResolvedValue([enrollment])
    Student.updateOne.mockResolvedValue({ modifiedCount: 1 })
    SchoolSettings.updateOne.mockResolvedValue({ modifiedCount: 1 })

    const res = { json: jest.fn(), status: jest.fn().mockReturnThis() }
    await run({ body: { toAcademicYearId: TO_YEAR_ID }, user: { schoolId: SCHOOL_ID } }, res)

    expect(StudentExamResult.findOne).not.toHaveBeenCalled()
    expect(Enrollment.create).not.toHaveBeenCalled()
    expect(Student.updateOne).toHaveBeenCalledWith(
      { _id: STUDENT_ID },
      expect.objectContaining({ lifecycleStatus: 'graduated' })
    )
    expect(enrollment.status).toBe('graduated')
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ promoted: 0, repeated: 0, graduated: 1, failed: [] }))
  })
})
