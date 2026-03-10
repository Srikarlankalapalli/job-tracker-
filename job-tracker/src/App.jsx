import { useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'srikar-job-tracker-v1'

const defaultForm = {
  role: '',
  company: '',
  location: '',
  status: 'Applied',
  appliedIn: '',
  implementedPartner: '',
  endClient: '',
  link: '',
  resumeUrl: '',
  jd: '',
  notes: ''
}

const statusOptions = ['Applied', 'Interviewing', 'Accepted', 'Rejected', 'No Response']

function formatDateTime(value) {
  return new Date(value).toLocaleString()
}

function formatDay(value) {
  return new Date(value).toLocaleDateString()
}

export default function App() {
  const [form, setForm] = useState(defaultForm)
  const [jobs, setJobs] = useState([])
  const [selectedJob, setSelectedJob] = useState(null)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        setJobs(JSON.parse(saved))
      } catch {
        setJobs([])
      }
      return
    }

    const loadSeed = async () => {
      try {
        const response = await fetch('/data.json')
        if (!response.ok) return
        const seed = await response.json()
        if (Array.isArray(seed) && seed.length > 0) {
          setJobs(seed)
        }
      } catch {
        // No seed available or invalid JSON
      }
    }

    loadSeed()
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs))
  }, [jobs])

  const today = new Date().toLocaleDateString()

  const todayCount = useMemo(() => {
    return jobs.filter((job) => new Date(job.appliedAt).toLocaleDateString() === today).length
  }, [jobs, today])

  const stats = useMemo(() => {
    return {
      total: jobs.length,
      applied: jobs.filter((job) => job.status === 'Applied').length,
      interviewing: jobs.filter((job) => job.status === 'Interviewing').length,
      accepted: jobs.filter((job) => job.status === 'Accepted').length,
      rejected: jobs.filter((job) => job.status === 'Rejected').length,
      noResponse: jobs.filter((job) => job.status === 'No Response').length
    }
  }, [jobs])

  const filteredJobs = useMemo(() => {
    return jobs
      .filter((job) => {
      const searchText = `${job.role} ${job.company} ${job.location} ${job.appliedIn} ${job.implementedPartner} ${job.endClient} ${job.jd} ${job.notes}`.toLowerCase()
        const matchesQuery = searchText.includes(query.toLowerCase())
        const matchesStatus = statusFilter === 'All' ? true : job.status === statusFilter
        return matchesQuery && matchesStatus
      })
      .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt))
  }, [jobs, query, statusFilter])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!form.role.trim() || !form.company.trim()) return

    if (editingId) {
      setJobs((prev) =>
        prev.map((job) =>
          job.id === editingId
            ? {
                ...job,
                ...form,
                updatedAt: new Date().toISOString()
              }
            : job
        )
      )
      setEditingId(null)
    } else {
      const newJob = {
        id: crypto.randomUUID(),
        ...form,
        appliedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      setJobs((prev) => [newJob, ...prev])
    }

    setForm(defaultForm)
  }

  const handleEdit = (job) => {
      setForm({
        role: job.role,
        company: job.company,
        location: job.location,
        status: job.status,
        appliedIn: job.appliedIn,
        implementedPartner: job.implementedPartner,
        endClient: job.endClient,
        link: job.link,
        resumeUrl: job.resumeUrl,
        jd: job.jd,
        notes: job.notes
      })
    setEditingId(job.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = (id) => {
    const updated = jobs.filter((job) => job.id !== id)
    setJobs(updated)
    if (selectedJob?.id === id) setSelectedJob(null)
    if (editingId === id) {
      setEditingId(null)
      setForm(defaultForm)
    }
  }

  const updateStatus = (id, status) => {
    setJobs((prev) =>
      prev.map((job) =>
        job.id === id
          ? {
              ...job,
              status,
              updatedAt: new Date().toISOString()
            }
          : job
      )
    )

    if (selectedJob?.id === id) {
      setSelectedJob((prev) => ({ ...prev, status, updatedAt: new Date().toISOString() }))
    }
  }

  return (
    <div className="min-h-screen grid-bg text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-5xl font-semibold tracking-tight text-cyan-300 sm:text-6xl lg:text-7xl">
              Srikar Job Tracker
            </h1>
          </div>
          <div className="glass rounded-3xl p-5 shadow-neon animate-float">
            <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Today</p>
            <p className="mt-2 text-3xl font-semibold text-cyan-300">{todayCount}</p>
            <p className="text-slate-400">applications added today</p>
          </div>
        </header>

        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
          {[
            ['Total', stats.total],
            ['Applied', stats.applied],
            ['Interviewing', stats.interviewing],
            ['Accepted', stats.accepted],
            ['Rejected', stats.rejected],
            ['No Response', stats.noResponse]
          ].map(([label, value]) => (
            <div key={label} className="glass rounded-2xl p-4 shadow-neon">
              <p className="text-sm text-slate-400">{label}</p>
              <p className="mt-2 text-3xl font-semibold">{value}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-8 xl:grid-cols-[1.05fr_1.25fr]">
          <div className="glass rounded-3xl p-6 shadow-neon">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-semibold">{editingId ? 'Edit job' : 'Add a new job'}</h2>
              {editingId && (
                <button
                  onClick={() => {
                    setEditingId(null)
                    setForm(defaultForm)
                  }}
                  className="rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-cyan-400 hover:text-cyan-300"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Input
                  label="Role"
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  placeholder="Sr. Golang Developer"
                />
                <Input
                  label="Company"
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  placeholder="Freddie Mac"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Input
                  label="Location"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Remote / Dallas, TX"
                />
                <Select label="Status" name="status" value={form.status} onChange={handleChange} options={statusOptions} />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Input
                  label="Applied in"
                  name="appliedIn"
                  value={form.appliedIn}
                  onChange={handleChange}
                  placeholder="LinkedIn, Referral, Company site..."
                />
                <Input
                  label="Implemented partner"
                  name="implementedPartner"
                  value={form.implementedPartner}
                  onChange={handleChange}
                  placeholder="Recruiting partner or agency"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Input
                  label="End client"
                  name="endClient"
                  value={form.endClient}
                  onChange={handleChange}
                  placeholder="Final hiring company or division"
                />
                <Input
                  label="Resume URL"
                  name="resumeUrl"
                  type="url"
                  value={form.resumeUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/resume.pdf"
                />
              </div>

              <Input label="Job link" name="link" value={form.link} onChange={handleChange} placeholder="Paste job URL here" />

              <TextArea
                label="Job description"
                name="jd"
                value={form.jd}
                onChange={handleChange}
                placeholder="Paste the full JD here"
                rows={8}
              />
              <TextArea
                label="Notes"
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Recruiter name, rate, follow-up details, referrals, anything useful"
                rows={4}
              />

              <button
                type="submit"
                className="w-full rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-500 to-emerald-400 px-5 py-3 text-base font-semibold text-slate-950 transition hover:scale-[1.01] active:scale-[0.99]"
              >
                {editingId ? 'Update application' : 'Save application'}
              </button>
            </form>
          </div>

          <div className="space-y-5">
            <div className="glass rounded-3xl p-5 shadow-neon">
              <div className="grid gap-4 md:grid-cols-[1fr_220px]">
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search role, company, notes, or JD"
                  className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400"
                >
                  <option value="All">All statuses</option>
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4">
              {filteredJobs.length === 0 ? (
                <div className="glass rounded-3xl p-8 text-center text-slate-400 shadow-neon">
                  No job applications yet. Add your first one and start tracking.
                </div>
              ) : (
                filteredJobs.map((job) => (
                  <div
                    key={job.id}
                    className="glass rounded-3xl p-5 shadow-neon transition hover:-translate-y-1 hover:border-cyan-400/30"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0 flex-1">
                        <button onClick={() => setSelectedJob(job)} className="text-left">
                          <h3 className="text-xl font-semibold text-cyan-300 hover:text-cyan-200">{job.role}</h3>
                        </button>
                        <p className="mt-1 text-slate-300">
                          {job.company} • {job.location || 'Location not added'}
                        </p>
                        <p className="mt-1 text-sm text-slate-200">
                          Applied in: {job.appliedIn || 'Not specified'}
                        </p>
                        <p className="text-sm text-slate-400">
                          Partner: {job.implementedPartner || '—'} • Client: {job.endClient || '—'}
                        </p>
                        <p className="mt-2 text-sm text-slate-400">
                          Applied: {formatDay(job.appliedAt)} • Last updated: {formatDateTime(job.updatedAt)}
                        </p>
                        {job.notes && <p className="mt-3 line-clamp-2 text-sm text-slate-300">{job.notes}</p>}
                      </div>

                      <div className="flex flex-col gap-3 lg:w-52">
                        <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-2 text-center text-sm text-cyan-300">
                          {job.status}
                        </span>

                        <select
                          value={job.status}
                          onChange={(e) => updateStatus(job.id, e.target.value)}
                          className="rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400"
                        >
                          {statusOptions.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        <button
                          onClick={() => handleEdit(job)}
                          className="rounded-2xl border border-white/10 px-3 py-2 text-sm text-slate-200 transition hover:border-cyan-400 hover:text-cyan-300"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(job.id)}
                          className="rounded-2xl border border-rose-400/20 px-3 py-2 text-sm text-rose-300 transition hover:bg-rose-500/10"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>

      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="glass max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl p-6 shadow-neon">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="mb-2 text-sm uppercase tracking-[0.2em] text-cyan-300">Saved job detail</p>
                <h2 className="text-3xl font-semibold">{selectedJob.role}</h2>
                <p className="mt-2 text-slate-300">
                  {selectedJob.company} • {selectedJob.location || 'Location not added'}
                </p>
                <p className="mt-2 text-sm text-slate-400">Applied on {formatDateTime(selectedJob.appliedAt)}</p>
              </div>
              <button
                onClick={() => setSelectedJob(null)}
                className="rounded-full border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:border-cyan-400 hover:text-cyan-300"
              >
                Close
              </button>
            </div>

            <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
              <div className="space-y-5">
                <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5">
                  <h3 className="mb-3 text-lg font-semibold text-cyan-300">Job Description</h3>
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-7 text-slate-200">
                    {selectedJob.jd || 'No JD saved yet.'}
                  </pre>
                </div>

                <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5">
                  <h3 className="mb-3 text-lg font-semibold text-cyan-300">Notes</h3>
                  <p className="whitespace-pre-wrap text-sm leading-7 text-slate-200">
                    {selectedJob.notes || 'No notes added yet.'}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5">
                  <h3 className="mb-3 text-lg font-semibold text-cyan-300">Summary</h3>
                  <div className="space-y-3 text-sm text-slate-300">
                    <p>
                      <span className="text-slate-400">Status:</span> {selectedJob.status}
                    </p>
                    <p>
                      <span className="text-slate-400">Created:</span> {formatDateTime(selectedJob.appliedAt)}
                    </p>
                    <p>
                      <span className="text-slate-400">Updated:</span> {formatDateTime(selectedJob.updatedAt)}
                    </p>
                  </div>
                </div>

                <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5">
                  <h3 className="mb-3 text-lg font-semibold text-cyan-300">Application context</h3>
                  <div className="space-y-2 text-sm text-slate-300">
                    <p>
                      <span className="text-slate-400">Applied in:</span> {selectedJob.appliedIn || 'Not specified'}
                    </p>
                    <p>
                      <span className="text-slate-400">Partner:</span> {selectedJob.implementedPartner || '—'}
                    </p>
                    <p>
                      <span className="text-slate-400">End client:</span> {selectedJob.endClient || '—'}
                    </p>
                  </div>
                </div>

                <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5">
                  <h3 className="mb-3 text-lg font-semibold text-cyan-300">Job Link</h3>
                  {selectedJob.link ? (
                    <a
                      href={selectedJob.link}
                      target="_blank"
                      rel="noreferrer"
                      className="break-all text-sm text-cyan-300 hover:text-cyan-200"
                    >
                      {selectedJob.link}
                    </a>
                    ) : (
                      <p className="text-sm text-slate-400">No job link added.</p>
                    )}
                  </div>
                <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5">
                  <h3 className="mb-3 text-lg font-semibold text-cyan-300">Resume</h3>
                  {selectedJob.resumeUrl ? (
                    <div className="space-y-3">
                      <div className="h-56 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/50">
                        <iframe
                          src={selectedJob.resumeUrl}
                          title="Resume preview"
                          className="h-full w-full"
                          loading="lazy"
                        />
                      </div>
                      <div className="flex flex-wrap gap-3">
                        <a
                          href={selectedJob.resumeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-2xl border border-cyan-400/30 px-4 py-2 text-sm text-cyan-300 transition hover:border-cyan-400 hover:text-cyan-200"
                        >
                          Open preview
                        </a>
                        <a
                          href={selectedJob.resumeUrl}
                          download
                          className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:border-white hover:text-white"
                        >
                          Download resume
                        </a>
                      </div>
                      <p className="text-xs text-slate-500">
                        Preview embeds the file inline; download only if needed.
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400">No resume link added.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Input({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-slate-300">{label}</span>
      <input
        {...props}
        className="w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400"
      />
    </label>
  )
}

function TextArea({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-slate-300">{label}</span>
      <textarea
        {...props}
        className="w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400"
      />
    </label>
  )
}

function Select({ label, options, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-slate-300">{label}</span>
      <select
        {...props}
        className="w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}
