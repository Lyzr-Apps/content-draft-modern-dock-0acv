'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import {
  HiOutlinePlusCircle,
  HiOutlineDocumentText,
  HiOutlineChartBar,
  HiOutlineCog,
  HiOutlineHome,
  HiOutlinePhotograph,
  HiOutlineCheck,
  HiOutlineChevronRight,
  HiOutlineChevronLeft,
  HiOutlineSearch,
  HiOutlineDownload,
  HiOutlineRefresh,
  HiOutlineX,
  HiOutlineClipboard,
  HiOutlineExternalLink,
  HiOutlineLightningBolt,
  HiOutlineEye,
  HiOutlineTrash,
  HiOutlinePencil,
  HiOutlineHashtag,
  HiOutlineTrendingUp,
  HiOutlineGlobe,
  HiOutlineBookOpen,
  HiOutlineLink,
  HiOutlineAnnotation,
  HiOutlineColorSwatch,
  HiOutlineTemplate,
  HiOutlineAdjustments,
  HiOutlineStar,
  HiOutlineSparkles,
  HiOutlineClock,
  HiOutlineStatusOnline,
  HiOutlineExclamationCircle,
  HiOutlineShare,
} from 'react-icons/hi'

// -- Agent IDs --
const BLOG_CONTENT_MANAGER_ID = '69a19661177bcf99abd09a06'
const SEO_ANALYST_ID = '69a1968845fd585f880a91a9'
const SOCIAL_CONTENT_ID = '69a19688177bcf99abd09a08'
const BRAND_GRAPHICS_ID = '69a19688f2417c8ef5b385ff'

// -- Types --
type ScreenType = 'dashboard' | 'brief' | 'draft-review' | 'social' | 'assets' | 'settings'
type CampaignStatus = 'draft' | 'in-review' | 'approved' | 'complete'

interface CampaignBrief {
  topic: string
  keywords: string
  audience: string
  toneNotes: string
  platforms: string[]
}

interface BlogDraft {
  title: string
  metaTitle: string
  metaDescription: string
  content: string
  wordCount: string
  keywordsUsed: string
  researchSummary: string
}

interface SeoAnalysis {
  overallScore: string
  keywordAnalysis: string
  readabilityScore: string
  metaSuggestions: string
  linkingOpportunities: string
  competitorGaps: string
  headingStructure: string
  recommendations: string
}

interface SocialContent {
  twitterThread: string
  linkedinPost: string
  instagramCaption: string
  hashtagSuggestions: string
  postingStrategy: string
  engagementTips: string
}

interface GraphicsData {
  imageDescription: string
  designRationale: string
  altText: string
  socialVariants: string
  imageUrls: string[]
}

interface Campaign {
  id: string
  title: string
  status: CampaignStatus
  createdAt: string
  brief: CampaignBrief
  blogDraft?: BlogDraft
  seoAnalysis?: SeoAnalysis
  socialContent?: SocialContent
  graphics?: GraphicsData
}

interface BrandSettings {
  voiceDescription: string
  toneAdjectives: string[]
  brandColors: string
  fontPreferences: string
  styleNotes: string
  defaultKeywords: string
}

interface AgentInfo {
  id: string
  name: string
  description: string
  type: string
}

const AGENTS: AgentInfo[] = [
  { id: BLOG_CONTENT_MANAGER_ID, name: 'Blog Content Manager', description: 'Coordinates research + blog writing', type: 'Manager (JSON)' },
  { id: SEO_ANALYST_ID, name: 'SEO Analyst', description: 'SEO scoring & keyword analysis', type: 'Perplexity Search' },
  { id: SOCIAL_CONTENT_ID, name: 'Social Content', description: 'Platform-specific social posts', type: 'Text (JSON)' },
  { id: BRAND_GRAPHICS_ID, name: 'Brand Graphics', description: 'Hero images & social banners', type: 'Image Output' },
]

const TONE_OPTIONS = ['Professional', 'Friendly', 'Bold', 'Witty', 'Authoritative', 'Casual', 'Inspirational', 'Technical']
const PLATFORM_OPTIONS = ['Twitter/X', 'LinkedIn', 'Instagram', 'Blog']

// -- Theme vars --
const THEME_VARS: React.CSSProperties = {
  '--background': '30 40% 98%',
  '--foreground': '20 40% 10%',
  '--card': '30 40% 96%',
  '--card-foreground': '20 40% 10%',
  '--primary': '24 95% 53%',
  '--primary-foreground': '30 40% 98%',
  '--secondary': '30 35% 92%',
  '--secondary-foreground': '20 40% 15%',
  '--accent': '12 80% 50%',
  '--accent-foreground': '30 40% 98%',
  '--muted': '30 30% 90%',
  '--muted-foreground': '20 25% 45%',
  '--border': '30 35% 88%',
  '--input': '30 30% 80%',
  '--ring': '24 95% 53%',
} as React.CSSProperties

// -- Sample data --
function getSampleCampaigns(): Campaign[] {
  return [
    {
      id: 'sample-1',
      title: 'AI in Healthcare 2025',
      status: 'complete',
      createdAt: '2025-02-20T10:00:00Z',
      brief: { topic: 'AI in Healthcare', keywords: 'AI, healthcare, diagnostics, machine learning', audience: 'Healthcare professionals and tech leaders', toneNotes: 'Professional and forward-looking', platforms: ['Blog', 'LinkedIn', 'Twitter/X'] },
      blogDraft: { title: 'How AI is Revolutionizing Healthcare in 2025', metaTitle: 'AI in Healthcare 2025: Transforming Patient Care', metaDescription: 'Discover how AI is transforming healthcare through advanced diagnostics, predictive analytics, and personalized treatment.', content: '# How AI is Revolutionizing Healthcare in 2025\n\nArtificial intelligence is rapidly transforming the healthcare landscape, bringing unprecedented capabilities to diagnostics, treatment planning, and patient care.\n\n## Key Trends Shaping the Future\n\n- **Predictive Diagnostics**: AI models can now detect diseases earlier than ever before, with accuracy rates exceeding 95% for certain conditions\n- **Personalized Treatment Plans**: Machine learning algorithms analyze patient data to tailor treatments to individual genetic profiles\n- **Administrative Automation**: AI-powered scheduling and documentation tools are reducing physician burnout by 30%\n\n## Impact on Patient Outcomes\n\nHospitals that have adopted AI-driven diagnostic tools report a 40% improvement in early detection rates. This translates to better patient outcomes and reduced healthcare costs.\n\n## The Road Ahead\n\nAs we look forward, the integration of AI into healthcare promises to make quality care more accessible to everyone, regardless of geographic location or economic status.', wordCount: '1,250', keywordsUsed: 'AI, healthcare, diagnostics, machine learning, predictive analytics', researchSummary: '**Key Research Findings:**\n\n- The global AI in healthcare market is projected to reach $187.95 billion by 2030\n- 86% of healthcare organizations currently use some form of AI technology\n- AI-powered diagnostics have improved early detection rates by 40% across major hospitals\n- The FDA has approved over 500 AI/ML-enabled medical devices as of 2024' },
      seoAnalysis: { overallScore: '87/100', keywordAnalysis: 'Primary keyword "AI healthcare" appears 8 times with good distribution throughout the content. Keyword density is at 2.1% which is optimal. Consider adding "telemedicine AI" as a secondary keyword to capture additional search traffic.', readabilityScore: 'Flesch-Kincaid Grade Level: 9 - Good for professional audience. Sentences average 18 words which is within optimal range.', metaSuggestions: 'Meta title is strong at 48 characters. Consider adding a call-to-action to the meta description. Current meta description length is 142 characters - try to reach 155 for maximum SERP visibility.', linkingOpportunities: '- Link to WHO AI guidelines for healthcare\n- Reference recent Nature Medicine studies on AI diagnostics\n- Internal link opportunity: "AI trends" pillar page\n- Add link to FDA AI/ML medical device database', competitorGaps: '- Competitors are covering AI in mental health heavily - consider adding a dedicated section\n- Few competitors discuss AI ethics in healthcare - this is a differentiation opportunity\n- Add patient testimonials or case studies for social proof', headingStructure: 'H1 > H2 > H3 hierarchy is correctly implemented. Consider adding H3 subheadings under "Key Trends" for each bullet point to improve scanability and SEO structure.', recommendations: '1. Add 2-3 internal links to related blog posts\n2. Include a FAQ section for featured snippet opportunities\n3. Add alt text to all images with target keywords\n4. Consider adding a comparison table for visual variety\n5. Expand the conclusion section with a clear CTA\n6. Add schema markup for Article type' },
      socialContent: { twitterThread: '1/ AI is reshaping healthcare as we know it. Here is what is happening in 2025:\n\n2/ Predictive diagnostics are detecting diseases 40% earlier than traditional methods. AI accuracy rates now exceed 95% for certain conditions.\n\n3/ Personalized treatment plans powered by ML are analyzing individual genetic profiles to create tailored therapies.\n\n4/ Administrative automation is reducing physician burnout by 30%. More time with patients, less time with paperwork.\n\n5/ The future of healthcare is AI-powered and patient-centered. Read our full analysis below.', linkedinPost: 'The healthcare industry is experiencing an AI revolution that is transforming patient outcomes at every level.\n\nFrom our latest research, here are the key insights:\n\n- 40% improvement in early disease detection rates with AI diagnostics\n- ML-driven treatment personalization based on genetic profiles\n- 30% reduction in administrative burden through automation\n- Over 500 FDA-approved AI/ML medical devices\n\nThe numbers tell a compelling story: organizations that embrace AI in healthcare are not just improving efficiency, they are saving lives.\n\nWhat AI healthcare innovations excite you most? Share your thoughts in the comments.\n\n#AIHealthcare #DigitalHealth #FutureOfMedicine', instagramCaption: 'The future of healthcare is here, and it is powered by AI.\n\nSwipe to discover how artificial intelligence is revolutionizing:\n- Disease detection (40% earlier than ever)\n- Treatment personalization\n- Reducing doctor burnout by 30%\n\nThe healthcare AI market will reach $187.95B by 2030. Are you ready for the future?\n\nSave this post for later.', hashtagSuggestions: '#AIHealthcare #DigitalHealth #MedTech #HealthTech #AI2025 #FutureOfMedicine #HealthInnovation #MachineLearning #PatientCare #MedicalAI', postingStrategy: '- LinkedIn article: Tuesday or Wednesday, 9-11am EST for maximum B2B engagement\n- Twitter thread: Wednesday afternoon 1-3pm for tech-savvy audience\n- Instagram carousel: Friday morning 8-10am for broader reach\n- Space posts 24-48 hours apart for sustained visibility', engagementTips: '- Ask a thought-provoking question in your LinkedIn post to drive comments\n- Use polls on Twitter to boost engagement metrics\n- Include patient success stories for emotional connection\n- Respond to all comments within the first hour for algorithm boost\n- Cross-reference posts across platforms with consistent messaging' },
      graphics: { imageDescription: 'A futuristic hospital corridor with holographic AI interfaces displaying patient data and diagnostic charts, rendered in warm sunset orange and coral tones with clean modern lines.', designRationale: 'The design combines medical professionalism with futuristic tech elements. The warm color palette aligns with the brand sunset theme while suggesting innovation and warmth in patient care. Clean geometric shapes convey precision and trust.', altText: 'AI-powered healthcare technology visualization showing holographic medical data displays in a modern hospital setting', socialVariants: '- LinkedIn banner (1200x627): Wider crop focusing on the holographic displays with text overlay space on the left\n- Twitter header (1500x500): Panoramic view of the corridor with subtle branding\n- Instagram square (1080x1080): Close-up of AI diagnostic interface with bold typography overlay', imageUrls: ['https://placehold.co/1200x627/f97316/fff?text=AI+Healthcare+Hero', 'https://placehold.co/1080x1080/ea580c/fff?text=AI+Health+IG', 'https://placehold.co/1500x500/f97316/fff?text=AI+Health+Banner'] },
    },
    {
      id: 'sample-2',
      title: 'Sustainable Fashion Guide',
      status: 'in-review',
      createdAt: '2025-02-22T14:30:00Z',
      brief: { topic: 'Sustainable Fashion', keywords: 'sustainable fashion, eco-friendly, ethical clothing', audience: 'Eco-conscious millennials and Gen Z', toneNotes: 'Friendly and inspiring', platforms: ['Instagram', 'Twitter/X', 'Blog'] },
      blogDraft: { title: 'Your Complete Guide to Sustainable Fashion in 2025', metaTitle: 'Sustainable Fashion Guide 2025 | Eco-Friendly Style Tips', metaDescription: 'Learn how to build a sustainable wardrobe with our comprehensive guide to ethical and eco-friendly fashion choices.', content: '# Your Complete Guide to Sustainable Fashion\n\nSustainable fashion is more than a trend - it is a movement that is reshaping how we think about clothing.\n\n## Why It Matters\n\nThe fashion industry accounts for 10% of global carbon emissions and is the second-largest consumer of water worldwide.\n\n## Getting Started\n\n- **Buy Less, Choose Well**: Invest in quality pieces that last for years\n- **Support Ethical Brands**: Look for B-Corp certifications and fair trade labels\n- **Embrace Second-Hand**: Thrift shopping is not just eco-friendly, it is trendy\n- **Care for Your Clothes**: Proper washing and storage extends garment life by 50%\n\n## Top Sustainable Brands to Watch\n\n1. Patagonia - Leading outdoor sustainability\n2. Reformation - Stylish and eco-conscious\n3. Eileen Fisher - Timeless sustainable design', wordCount: '980', keywordsUsed: 'sustainable fashion, eco-friendly, ethical clothing, green wardrobe', researchSummary: 'The sustainable fashion market is projected to reach $8.25 billion by 2025. 73% of Gen Z consumers are willing to pay more for sustainable products.' },
    },
    {
      id: 'sample-3',
      title: 'SaaS Onboarding Best Practices',
      status: 'draft',
      createdAt: '2025-02-25T09:15:00Z',
      brief: { topic: 'SaaS User Onboarding', keywords: 'SaaS onboarding, user retention, product adoption', audience: 'Product managers and SaaS founders', toneNotes: 'Technical but accessible', platforms: ['LinkedIn', 'Blog'] },
    },
  ]
}

function getDefaultBrandSettings(): BrandSettings {
  return {
    voiceDescription: '',
    toneAdjectives: [],
    brandColors: '',
    fontPreferences: '',
    styleNotes: '',
    defaultKeywords: '',
  }
}

// -- Helpers --
function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return dateStr
  }
}

function statusColor(status: CampaignStatus): string {
  switch (status) {
    case 'draft': return 'bg-muted text-muted-foreground'
    case 'in-review': return 'bg-yellow-100 text-yellow-800'
    case 'approved': return 'bg-blue-100 text-blue-800'
    case 'complete': return 'bg-green-100 text-green-800'
    default: return 'bg-muted text-muted-foreground'
  }
}

function statusLabel(status: CampaignStatus): string {
  switch (status) {
    case 'draft': return 'Draft'
    case 'in-review': return 'In Review'
    case 'approved': return 'Approved'
    case 'complete': return 'Complete'
    default: return status
  }
}

// -- Markdown renderer --
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      <span key={i}>{part}</span>
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

// -- ErrorBoundary --
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// -- Glass Card wrapper --
function GlassCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-md shadow-sm', className)}>
      {children}
    </div>
  )
}

// -- Loading Skeleton --
function LoadingSkeleton({ message }: { message: string }) {
  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center gap-3">
        <div className="h-5 w-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        <p className="text-sm font-medium text-muted-foreground">{message}</p>
      </div>
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  )
}

// -- Workflow step indicator --
function WorkflowStepper({ currentStep }: { currentStep: number }) {
  const steps = [
    { label: 'Brief', icon: HiOutlineDocumentText },
    { label: 'Draft', icon: HiOutlinePencil },
    { label: 'SEO', icon: HiOutlineChartBar },
    { label: 'Social', icon: HiOutlineShare },
    { label: 'Assets', icon: HiOutlinePhotograph },
  ]
  return (
    <div className="flex items-center gap-1 mb-6 flex-wrap">
      {steps.map((step, i) => {
        const StepIcon = step.icon
        const isActive = i === currentStep
        const isDone = i < currentStep
        return (
          <React.Fragment key={step.label}>
            <div className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all', isActive ? 'bg-primary text-primary-foreground' : isDone ? 'bg-green-100 text-green-800' : 'bg-muted text-muted-foreground')}>
              {isDone ? <HiOutlineCheck className="h-3.5 w-3.5" /> : <StepIcon className="h-3.5 w-3.5" />}
              <span>{step.label}</span>
            </div>
            {i < steps.length - 1 && <HiOutlineChevronRight className="h-3 w-3 text-muted-foreground flex-shrink-0" />}
          </React.Fragment>
        )
      })}
    </div>
  )
}

// -- Platform chip --
function PlatformChip({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={cn('px-3 py-1.5 rounded-full text-xs font-medium border transition-all', selected ? 'bg-primary text-primary-foreground border-primary' : 'bg-white/50 text-foreground border-border hover:border-primary/50')}>
      {label}
    </button>
  )
}

// -- Tone chip --
function ToneChip({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={cn('px-3 py-1.5 rounded-full text-xs font-medium border transition-all', selected ? 'bg-accent text-accent-foreground border-accent' : 'bg-white/50 text-foreground border-border hover:border-accent/50')}>
      {label}
    </button>
  )
}

// ============================
// MAIN PAGE COMPONENT
// ============================
export default function Page() {
  // -- State --
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('dashboard')
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [currentCampaign, setCurrentCampaign] = useState<Campaign | null>(null)
  const [sampleDataOn, setSampleDataOn] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [statusFilter, setStatusFilter] = useState<'all' | CampaignStatus>('all')

  // Brief form
  const [briefTopic, setBriefTopic] = useState('')
  const [briefKeywords, setBriefKeywords] = useState('')
  const [briefAudience, setBriefAudience] = useState('')
  const [briefTone, setBriefTone] = useState('')
  const [briefPlatforms, setBriefPlatforms] = useState<string[]>([])

  // Loading states
  const [blogLoading, setBlogLoading] = useState(false)
  const [seoLoading, setSeoLoading] = useState(false)
  const [socialLoading, setSocialLoading] = useState(false)
  const [graphicsLoading, setGraphicsLoading] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Error/Success state
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Brand Settings
  const [brandSettings, setBrandSettings] = useState<BrandSettings>(getDefaultBrandSettings())

  // -- Load from localStorage on mount --
  useEffect(() => {
    try {
      const saved = localStorage.getItem('brandforge-campaigns')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) setCampaigns(parsed)
      }
    } catch { /* ignore */ }
    try {
      const savedSettings = localStorage.getItem('brandforge-settings')
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings)
        if (parsed && typeof parsed === 'object') setBrandSettings(parsed)
      }
    } catch { /* ignore */ }
  }, [])

  // -- Persist campaigns --
  const saveCampaigns = useCallback((newCampaigns: Campaign[]) => {
    setCampaigns(newCampaigns)
    try { localStorage.setItem('brandforge-campaigns', JSON.stringify(newCampaigns)) } catch { /* ignore */ }
  }, [])

  // -- Persist settings --
  const saveBrandSettings = useCallback((newSettings: BrandSettings) => {
    setBrandSettings(newSettings)
    try { localStorage.setItem('brandforge-settings', JSON.stringify(newSettings)) } catch { /* ignore */ }
  }, [])

  // -- Update current campaign in campaigns list --
  const updateCampaign = useCallback((updated: Campaign) => {
    setCurrentCampaign(updated)
    setCampaigns(prev => {
      const newList = prev.map(c => c.id === updated.id ? updated : c)
      try { localStorage.setItem('brandforge-campaigns', JSON.stringify(newList)) } catch { /* ignore */ }
      return newList
    })
  }, [])

  // -- Sample data toggle --
  useEffect(() => {
    if (sampleDataOn) {
      const samples = getSampleCampaigns()
      setCampaigns(prev => {
        const nonSample = prev.filter(c => !c.id.startsWith('sample-'))
        return [...nonSample, ...samples]
      })
    } else {
      setCampaigns(prev => prev.filter(c => !c.id.startsWith('sample-')))
    }
  }, [sampleDataOn])

  // -- Clear status message after delay --
  useEffect(() => {
    if (statusMessage) {
      const timer = setTimeout(() => setStatusMessage(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [statusMessage])

  // -- Agent call: Blog Content Manager --
  const handleGenerateBlog = async () => {
    if (!briefTopic.trim()) {
      setStatusMessage({ type: 'error', text: 'Please enter a topic for the blog post.' })
      return
    }
    const newCampaign: Campaign = {
      id: generateId(),
      title: briefTopic,
      status: 'draft',
      createdAt: new Date().toISOString(),
      brief: {
        topic: briefTopic,
        keywords: briefKeywords,
        audience: briefAudience,
        toneNotes: briefTone,
        platforms: briefPlatforms,
      },
    }
    saveCampaigns([...campaigns.filter(c => !c.id.startsWith('sample-') || sampleDataOn), newCampaign])
    setCurrentCampaign(newCampaign)

    setBlogLoading(true)
    setActiveAgentId(BLOG_CONTENT_MANAGER_ID)
    setCurrentScreen('draft-review')

    try {
      const message = `Write a comprehensive blog post about: ${briefTopic}. Target keywords: ${briefKeywords || 'none specified'}. Target audience: ${briefAudience || 'general'}. Tone: ${briefTone || 'professional'}. Platforms: ${briefPlatforms.join(', ') || 'all'}.${brandSettings.voiceDescription ? ` Brand voice: ${brandSettings.voiceDescription}` : ''}${brandSettings.defaultKeywords ? ` Also incorporate these brand keywords: ${brandSettings.defaultKeywords}` : ''}`
      const result = await callAIAgent(message, BLOG_CONTENT_MANAGER_ID)

      if (result?.success) {
        const data = result?.response?.result || {}
        const updatedCampaign: Campaign = {
          ...newCampaign,
          status: 'in-review',
          blogDraft: {
            title: data?.blog_title ?? briefTopic,
            metaTitle: data?.meta_title ?? '',
            metaDescription: data?.meta_description ?? '',
            content: data?.blog_content ?? '',
            wordCount: data?.word_count ?? '',
            keywordsUsed: data?.keywords_used ?? '',
            researchSummary: data?.research_summary ?? '',
          },
        }
        updateCampaign(updatedCampaign)
        setStatusMessage({ type: 'success', text: 'Blog draft generated successfully!' })
      } else {
        setStatusMessage({ type: 'error', text: result?.error ?? 'Failed to generate blog draft.' })
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Network error while generating blog draft.' })
    } finally {
      setBlogLoading(false)
      setActiveAgentId(null)
    }
  }

  // -- Agent call: SEO Analyst --
  const handleRunSeo = async () => {
    if (!currentCampaign?.blogDraft?.content) {
      setStatusMessage({ type: 'error', text: 'No blog content to analyze.' })
      return
    }

    setSeoLoading(true)
    setActiveAgentId(SEO_ANALYST_ID)

    try {
      const message = `Analyze the following blog post for SEO optimization:\n\nTitle: ${currentCampaign.blogDraft.title}\nMeta Title: ${currentCampaign.blogDraft.metaTitle}\nMeta Description: ${currentCampaign.blogDraft.metaDescription}\nTarget Keywords: ${currentCampaign.brief.keywords}\n\nContent:\n${currentCampaign.blogDraft.content}`
      const result = await callAIAgent(message, SEO_ANALYST_ID)

      if (result?.success) {
        const data = result?.response?.result || {}
        const updatedCampaign: Campaign = {
          ...currentCampaign,
          seoAnalysis: {
            overallScore: data?.overall_seo_score ?? '',
            keywordAnalysis: data?.keyword_analysis ?? '',
            readabilityScore: data?.readability_score ?? '',
            metaSuggestions: data?.meta_suggestions ?? '',
            linkingOpportunities: data?.linking_opportunities ?? '',
            competitorGaps: data?.competitor_gaps ?? '',
            headingStructure: data?.heading_structure ?? '',
            recommendations: data?.recommendations ?? '',
          },
        }
        updateCampaign(updatedCampaign)
        setStatusMessage({ type: 'success', text: 'SEO analysis complete!' })
      } else {
        setStatusMessage({ type: 'error', text: result?.error ?? 'Failed to run SEO analysis.' })
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Network error during SEO analysis.' })
    } finally {
      setSeoLoading(false)
      setActiveAgentId(null)
    }
  }

  // -- Approve Draft --
  const handleApproveDraft = () => {
    if (!currentCampaign) return
    const updated: Campaign = { ...currentCampaign, status: 'approved' as CampaignStatus }
    updateCampaign(updated)
    setStatusMessage({ type: 'success', text: 'Draft approved! You can now generate social content.' })
  }

  // -- Agent call: Social Content --
  const handleGenerateSocial = async () => {
    if (!currentCampaign?.blogDraft?.content) {
      setStatusMessage({ type: 'error', text: 'No blog content to repurpose.' })
      return
    }

    setSocialLoading(true)
    setActiveAgentId(SOCIAL_CONTENT_ID)
    setCurrentScreen('social')

    try {
      const message = `Repurpose the following blog post into social media content for Twitter/X, LinkedIn, and Instagram:\n\nTitle: ${currentCampaign.blogDraft.title}\n\nContent:\n${currentCampaign.blogDraft.content}\n\nTarget audience: ${currentCampaign.brief.audience || 'general'}. Tone: ${currentCampaign.brief.toneNotes || 'professional'}.${brandSettings.voiceDescription ? ` Brand voice: ${brandSettings.voiceDescription}` : ''}`
      const result = await callAIAgent(message, SOCIAL_CONTENT_ID)

      if (result?.success) {
        const data = result?.response?.result || {}
        const updated: Campaign = {
          ...currentCampaign,
          socialContent: {
            twitterThread: data?.twitter_thread ?? '',
            linkedinPost: data?.linkedin_post ?? '',
            instagramCaption: data?.instagram_caption ?? '',
            hashtagSuggestions: data?.hashtag_suggestions ?? '',
            postingStrategy: data?.posting_strategy ?? '',
            engagementTips: data?.engagement_tips ?? '',
          },
        }
        updateCampaign(updated)
        setStatusMessage({ type: 'success', text: 'Social content generated!' })
      } else {
        setStatusMessage({ type: 'error', text: result?.error ?? 'Failed to generate social content.' })
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Network error while generating social content.' })
    } finally {
      setSocialLoading(false)
      setActiveAgentId(null)
    }
  }

  // -- Agent call: Brand Graphics --
  const handleGenerateGraphics = async () => {
    if (!currentCampaign?.blogDraft?.title) {
      setStatusMessage({ type: 'error', text: 'No campaign content for graphics generation.' })
      return
    }

    setGraphicsLoading(true)
    setActiveAgentId(BRAND_GRAPHICS_ID)
    setCurrentScreen('assets')

    try {
      const message = `Generate brand-aligned hero images and social media graphics for a blog post titled "${currentCampaign.blogDraft.title}". The blog is about: ${currentCampaign.brief.topic}. Target platforms: ${currentCampaign.brief.platforms.join(', ') || 'all'}.${brandSettings.brandColors ? ` Brand colors: ${brandSettings.brandColors}` : ''}${brandSettings.styleNotes ? ` Visual style: ${brandSettings.styleNotes}` : ''}`
      const result = await callAIAgent(message, BRAND_GRAPHICS_ID)

      if (result?.success) {
        const data = result?.response?.result || {}
        const artifactFiles = result?.module_outputs?.artifact_files
        const imageUrls = Array.isArray(artifactFiles) ? artifactFiles.map((f: any) => f?.file_url).filter(Boolean) : []

        const updated: Campaign = {
          ...currentCampaign,
          graphics: {
            imageDescription: data?.image_description ?? '',
            designRationale: data?.design_rationale ?? '',
            altText: data?.alt_text ?? '',
            socialVariants: data?.social_variants ?? '',
            imageUrls: imageUrls as string[],
          },
        }
        updateCampaign(updated)
        setStatusMessage({ type: 'success', text: 'Graphics generated!' })
      } else {
        setStatusMessage({ type: 'error', text: result?.error ?? 'Failed to generate graphics.' })
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Network error while generating graphics.' })
    } finally {
      setGraphicsLoading(false)
      setActiveAgentId(null)
    }
  }

  // -- Mark Complete --
  const handleMarkComplete = () => {
    if (!currentCampaign) return
    const updated: Campaign = { ...currentCampaign, status: 'complete' as CampaignStatus }
    updateCampaign(updated)
    setStatusMessage({ type: 'success', text: 'Campaign marked as complete!' })
    setCurrentScreen('dashboard')
    setCurrentCampaign(null)
  }

  // -- Delete campaign --
  const handleDeleteCampaign = (id: string) => {
    saveCampaigns(campaigns.filter(c => c.id !== id))
    if (currentCampaign?.id === id) {
      setCurrentCampaign(null)
      setCurrentScreen('dashboard')
    }
  }

  // -- Open existing campaign --
  const openCampaign = (campaign: Campaign) => {
    setCurrentCampaign(campaign)
    if (campaign.graphics) setCurrentScreen('assets')
    else if (campaign.socialContent) setCurrentScreen('social')
    else if (campaign.blogDraft) setCurrentScreen('draft-review')
    else setCurrentScreen('brief')
  }

  // -- Reset brief form --
  const resetBriefForm = () => {
    setBriefTopic('')
    setBriefKeywords('')
    setBriefAudience('')
    setBriefTone('')
    setBriefPlatforms([])
  }

  // -- Start new campaign --
  const startNewCampaign = () => {
    resetBriefForm()
    setCurrentCampaign(null)
    setCurrentScreen('brief')
  }

  // -- Filtered campaigns --
  const filteredCampaigns = statusFilter === 'all' ? campaigns : campaigns.filter(c => c.status === statusFilter)

  // ===========================================================
  // RENDER: LEFT SIDEBAR
  // ===========================================================
  function renderSidebar() {
    return (
      <div className={cn('flex flex-col h-full border-r border-border transition-all duration-300', sidebarCollapsed ? 'w-16' : 'w-64')} style={{ background: 'hsl(30 38% 95%)' }}>
        <div className="flex items-center justify-between p-4 border-b border-border">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))' }}>
                <HiOutlineSparkles className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold text-base tracking-tight">BrandForge</span>
            </div>
          )}
          {sidebarCollapsed && (
            <div className="h-8 w-8 rounded-lg flex items-center justify-center mx-auto" style={{ background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))' }}>
              <HiOutlineSparkles className="h-4 w-4 text-white" />
            </div>
          )}
          {!sidebarCollapsed && (
            <button onClick={() => setSidebarCollapsed(true)} className="p-1.5 rounded-lg hover:bg-secondary transition-colors">
              <HiOutlineChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <div className="p-2 border-b border-border">
            <button onClick={() => setSidebarCollapsed(false)} className="p-1.5 rounded-lg hover:bg-secondary transition-colors mx-auto block">
              <HiOutlineChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        <nav className="flex-1 p-3 space-y-1">
          <button onClick={() => { setCurrentScreen('dashboard'); setCurrentCampaign(null) }} className={cn('w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all', currentScreen === 'dashboard' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-secondary hover:text-foreground')}>
            <HiOutlineHome className="h-4 w-4 flex-shrink-0" />
            {!sidebarCollapsed && <span>Dashboard</span>}
          </button>
          <button onClick={startNewCampaign} className={cn('w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all', currentScreen === 'brief' && !currentCampaign ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-secondary hover:text-foreground')}>
            <HiOutlinePlusCircle className="h-4 w-4 flex-shrink-0" />
            {!sidebarCollapsed && <span>New Campaign</span>}
          </button>
          <button onClick={() => setCurrentScreen('settings')} className={cn('w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all', currentScreen === 'settings' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-secondary hover:text-foreground')}>
            <HiOutlineCog className="h-4 w-4 flex-shrink-0" />
            {!sidebarCollapsed && <span>Brand Settings</span>}
          </button>
        </nav>

        {!sidebarCollapsed && (
          <div className="border-t border-border p-3">
            <p className="text-xs font-medium text-muted-foreground mb-2 px-2">Recent Campaigns</p>
            <ScrollArea className="h-36">
              <div className="space-y-1">
                {campaigns.length === 0 && (
                  <p className="text-xs text-muted-foreground px-2">No campaigns yet</p>
                )}
                {campaigns.slice(0, 8).map(c => (
                  <button key={c.id} onClick={() => openCampaign(c)} className={cn('w-full flex items-center justify-between px-2 py-1.5 rounded-md text-xs hover:bg-secondary transition-colors', currentCampaign?.id === c.id ? 'bg-secondary' : '')}>
                    <span className="truncate text-left flex-1 mr-2">{c.title}</span>
                    <span className={cn('px-1.5 py-0.5 rounded-full text-[10px] font-medium flex-shrink-0', statusColor(c.status))}>{statusLabel(c.status)}</span>
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}

        {!sidebarCollapsed && (
          <div className="border-t border-border p-3">
            <p className="text-xs font-medium text-muted-foreground mb-2 px-2">AI Agents</p>
            <div className="space-y-1">
              {AGENTS.map(agent => (
                <div key={agent.id} className="flex items-center gap-2 px-2 py-1">
                  <div className={cn('h-2 w-2 rounded-full flex-shrink-0', activeAgentId === agent.id ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30')} />
                  <span className="text-[11px] text-muted-foreground truncate">{agent.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  // ===========================================================
  // RENDER: DASHBOARD SCREEN
  // ===========================================================
  function renderDashboard() {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Campaign Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your marketing campaigns from research to launch</p>
          </div>
          <Button onClick={startNewCampaign} className="gap-2">
            <HiOutlinePlusCircle className="h-4 w-4" />
            New Campaign
          </Button>
        </div>

        <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)} className="mb-6">
          <TabsList>
            <TabsTrigger value="all">All ({campaigns.length})</TabsTrigger>
            <TabsTrigger value="draft">Draft</TabsTrigger>
            <TabsTrigger value="in-review">In Review</TabsTrigger>
            <TabsTrigger value="approved">Approved</TabsTrigger>
            <TabsTrigger value="complete">Complete</TabsTrigger>
          </TabsList>
        </Tabs>

        {filteredCampaigns.length === 0 ? (
          <GlassCard className="p-12 text-center">
            <HiOutlineTemplate className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No campaigns yet</h3>
            <p className="text-sm text-muted-foreground mb-6">Create your first campaign to get started with AI-powered content creation.</p>
            <Button onClick={startNewCampaign} className="gap-2">
              <HiOutlinePlusCircle className="h-4 w-4" />
              Create Your First Campaign
            </Button>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCampaigns.map(campaign => (
              <GlassCard key={campaign.id} className="hover:shadow-md transition-shadow cursor-pointer group">
                <div onClick={() => openCampaign(campaign)} className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <Badge className={cn('text-xs', statusColor(campaign.status))}>{statusLabel(campaign.status)}</Badge>
                    <button onClick={(e) => { e.stopPropagation(); handleDeleteCampaign(campaign.id) }} className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-destructive/10 transition-all">
                      <HiOutlineTrash className="h-3.5 w-3.5 text-destructive" />
                    </button>
                  </div>
                  <h3 className="font-semibold text-sm mb-1 line-clamp-2">{campaign.title}</h3>
                  <p className="text-xs text-muted-foreground mb-3">{formatDate(campaign.createdAt)}</p>
                  <div className="flex flex-wrap gap-1">
                    {Array.isArray(campaign?.brief?.platforms) && campaign.brief.platforms.map(p => (
                      <span key={p} className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">{p}</span>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
                    <div className={cn('h-1.5 w-1.5 rounded-full', campaign.blogDraft ? 'bg-green-500' : 'bg-muted')} />
                    <span className="text-[10px] text-muted-foreground">Blog</span>
                    <div className={cn('h-1.5 w-1.5 rounded-full', campaign.seoAnalysis ? 'bg-green-500' : 'bg-muted')} />
                    <span className="text-[10px] text-muted-foreground">SEO</span>
                    <div className={cn('h-1.5 w-1.5 rounded-full', campaign.socialContent ? 'bg-green-500' : 'bg-muted')} />
                    <span className="text-[10px] text-muted-foreground">Social</span>
                    <div className={cn('h-1.5 w-1.5 rounded-full', campaign.graphics ? 'bg-green-500' : 'bg-muted')} />
                    <span className="text-[10px] text-muted-foreground">Graphics</span>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    )
  }

  // ===========================================================
  // RENDER: CONTENT BRIEF FORM
  // ===========================================================
  function renderBriefForm() {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">Create Content Brief</h1>
          <p className="text-sm text-muted-foreground mt-1">Define your campaign goals and let AI do the heavy lifting</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-5">
            <GlassCard className="p-5 space-y-4">
              <div>
                <Label htmlFor="topic" className="text-sm font-medium">Topic *</Label>
                <Input id="topic" placeholder="e.g., AI in Healthcare 2025" value={briefTopic} onChange={(e) => setBriefTopic(e.target.value)} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="keywords" className="text-sm font-medium">Target Keywords</Label>
                <Input id="keywords" placeholder="e.g., AI, healthcare, diagnostics" value={briefKeywords} onChange={(e) => setBriefKeywords(e.target.value)} className="mt-1.5" />
                <p className="text-xs text-muted-foreground mt-1">Comma-separated keywords for SEO targeting</p>
              </div>
              <div>
                <Label htmlFor="audience" className="text-sm font-medium">Target Audience</Label>
                <Textarea id="audience" placeholder="Describe your target audience..." value={briefAudience} onChange={(e) => setBriefAudience(e.target.value)} className="mt-1.5" rows={3} />
              </div>
            </GlassCard>
          </div>

          <div className="space-y-5">
            <GlassCard className="p-5 space-y-4">
              <div>
                <Label htmlFor="tone" className="text-sm font-medium">Tone Notes</Label>
                <Textarea id="tone" placeholder="Describe the desired tone and style..." value={briefTone} onChange={(e) => setBriefTone(e.target.value)} className="mt-1.5" rows={3} />
              </div>
              <div>
                <Label className="text-sm font-medium">Platform Targets</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {PLATFORM_OPTIONS.map(p => (
                    <PlatformChip key={p} label={p} selected={briefPlatforms.includes(p)} onClick={() => setBriefPlatforms(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p])} />
                  ))}
                </div>
              </div>
            </GlassCard>

            {brandSettings.voiceDescription && (
              <GlassCard className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <HiOutlineColorSwatch className="h-4 w-4 text-primary" />
                  <span className="text-xs font-medium">Brand Voice Applied</span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{brandSettings.voiceDescription}</p>
              </GlassCard>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={handleGenerateBlog} disabled={blogLoading || !briefTopic.trim()} className="gap-2 px-6">
            {blogLoading ? (
              <>
                <div className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <HiOutlineLightningBolt className="h-4 w-4" />
                Generate Blog Draft
              </>
            )}
          </Button>
        </div>
      </div>
    )
  }

  // ===========================================================
  // RENDER: DRAFT REVIEW SCREEN
  // ===========================================================
  function renderDraftReview() {
    const draft = currentCampaign?.blogDraft
    const seo = currentCampaign?.seoAnalysis
    const isApproved = currentCampaign?.status === 'approved' || currentCampaign?.status === 'complete'

    return (
      <div className="p-6 max-w-6xl mx-auto">
        <WorkflowStepper currentStep={seo ? 2 : 1} />

        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Draft Review</h1>
            <p className="text-sm text-muted-foreground mt-1">{draft?.title ?? currentCampaign?.title ?? 'Review your generated content'}</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {draft && !seoLoading && (
              <Button variant="outline" onClick={handleRunSeo} disabled={seoLoading} className="gap-2">
                <HiOutlineSearch className="h-4 w-4" />
                Run SEO Analysis
              </Button>
            )}
            {draft && !isApproved && (
              <Button onClick={handleApproveDraft} className="gap-2">
                <HiOutlineCheck className="h-4 w-4" />
                Approve Draft
              </Button>
            )}
            {isApproved && (
              <Button onClick={handleGenerateSocial} disabled={socialLoading} className="gap-2">
                <HiOutlineShare className="h-4 w-4" />
                Generate Social Posts
              </Button>
            )}
          </div>
        </div>

        {blogLoading ? (
          <GlassCard>
            <LoadingSkeleton message="Researching and writing your blog post... This may take a minute." />
          </GlassCard>
        ) : !draft ? (
          <GlassCard className="p-12 text-center">
            <HiOutlineDocumentText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No draft yet</h3>
            <p className="text-sm text-muted-foreground">Generate a blog draft from the content brief.</p>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <GlassCard className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Meta Title</p>
                    <p className="text-sm">{draft?.metaTitle || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Word Count</p>
                    <p className="text-sm">{draft?.wordCount || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Keywords Used</p>
                    <p className="text-sm">{draft?.keywordsUsed || '-'}</p>
                  </div>
                </div>
                {draft?.metaDescription && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Meta Description</p>
                    <p className="text-sm">{draft.metaDescription}</p>
                  </div>
                )}
              </GlassCard>

              <GlassCard className="p-6">
                <ScrollArea className="max-h-[600px]">
                  <article className="max-w-none">
                    {renderMarkdown(draft?.content ?? '')}
                  </article>
                </ScrollArea>
              </GlassCard>

              {draft?.researchSummary && (
                <Accordion type="single" collapsible>
                  <AccordionItem value="research" className="border-none">
                    <GlassCard>
                      <AccordionTrigger className="px-5 py-3 hover:no-underline">
                        <div className="flex items-center gap-2">
                          <HiOutlineBookOpen className="h-4 w-4 text-primary" />
                          <span className="text-sm font-medium">Research Summary</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-5 pb-4">
                        {renderMarkdown(draft.researchSummary)}
                      </AccordionContent>
                    </GlassCard>
                  </AccordionItem>
                </Accordion>
              )}
            </div>

            <div className="space-y-4">
              {seoLoading ? (
                <GlassCard>
                  <LoadingSkeleton message="Analyzing SEO performance..." />
                </GlassCard>
              ) : seo ? (
                <>
                  <GlassCard className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold flex items-center gap-2">
                        <HiOutlineChartBar className="h-4 w-4 text-primary" />
                        SEO Score
                      </h3>
                      <Badge className="bg-primary/10 text-primary text-xs">{seo?.overallScore || 'N/A'}</Badge>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">Readability</p>
                        <p className="text-sm">{seo?.readabilityScore || '-'}</p>
                      </div>
                      <Separator />
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">Keyword Analysis</p>
                        <div className="text-sm">{renderMarkdown(seo?.keywordAnalysis ?? '')}</div>
                      </div>
                      <Separator />
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">Meta Suggestions</p>
                        <div className="text-sm">{renderMarkdown(seo?.metaSuggestions ?? '')}</div>
                      </div>
                    </div>
                  </GlassCard>

                  <GlassCard className="p-5 space-y-4">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1.5">
                        <HiOutlineLink className="h-3.5 w-3.5" /> Linking Opportunities
                      </p>
                      <div className="text-sm">{renderMarkdown(seo?.linkingOpportunities ?? '')}</div>
                    </div>
                    <Separator />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1.5">
                        <HiOutlineTrendingUp className="h-3.5 w-3.5" /> Competitor Gaps
                      </p>
                      <div className="text-sm">{renderMarkdown(seo?.competitorGaps ?? '')}</div>
                    </div>
                    <Separator />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1.5">
                        <HiOutlineAnnotation className="h-3.5 w-3.5" /> Heading Structure
                      </p>
                      <div className="text-sm">{renderMarkdown(seo?.headingStructure ?? '')}</div>
                    </div>
                  </GlassCard>

                  <GlassCard className="p-5">
                    <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                      <HiOutlineStar className="h-4 w-4 text-accent" />
                      Recommendations
                    </h3>
                    <div className="text-sm">{renderMarkdown(seo?.recommendations ?? '')}</div>
                  </GlassCard>
                </>
              ) : (
                <GlassCard className="p-5 text-center">
                  <HiOutlineChartBar className="h-10 w-10 mx-auto text-muted-foreground/40 mb-3" />
                  <p className="text-sm font-medium mb-1">SEO Analysis</p>
                  <p className="text-xs text-muted-foreground mb-4">Click &quot;Run SEO Analysis&quot; to get a detailed SEO scorecard for this content.</p>
                  <Button variant="outline" size="sm" onClick={handleRunSeo} disabled={seoLoading} className="gap-1.5">
                    <HiOutlineSearch className="h-3.5 w-3.5" />
                    Analyze Now
                  </Button>
                </GlassCard>
              )}
            </div>
          </div>
        )}
      </div>
    )
  }

  // ===========================================================
  // RENDER: SOCIAL CONTENT SCREEN
  // ===========================================================
  function renderSocialContent() {
    const social = currentCampaign?.socialContent

    return (
      <div className="p-6 max-w-5xl mx-auto">
        <WorkflowStepper currentStep={3} />

        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Social Content</h1>
            <p className="text-sm text-muted-foreground mt-1">Platform-specific posts generated from your blog</p>
          </div>
          <div className="flex gap-2">
            {social && (
              <Button onClick={handleGenerateGraphics} disabled={graphicsLoading} className="gap-2">
                <HiOutlinePhotograph className="h-4 w-4" />
                Generate Graphics
              </Button>
            )}
          </div>
        </div>

        {socialLoading ? (
          <GlassCard>
            <LoadingSkeleton message="Generating platform-specific social content..." />
          </GlassCard>
        ) : !social ? (
          <GlassCard className="p-12 text-center">
            <HiOutlineShare className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No social content yet</h3>
            <p className="text-sm text-muted-foreground mb-4">Approve your blog draft first, then generate social posts.</p>
            {(currentCampaign?.status === 'approved' || currentCampaign?.status === 'complete') && (
              <Button onClick={handleGenerateSocial} disabled={socialLoading} className="gap-2">
                <HiOutlineLightningBolt className="h-4 w-4" />
                Generate Social Posts
              </Button>
            )}
          </GlassCard>
        ) : (
          <div className="space-y-6">
            <GlassCard className="overflow-hidden">
              <div className="bg-black text-white px-5 py-3 flex items-center gap-2">
                <HiOutlineGlobe className="h-4 w-4" />
                <span className="text-sm font-semibold">Twitter / X Thread</span>
              </div>
              <div className="p-5">
                <div className="text-sm whitespace-pre-wrap leading-relaxed">{renderMarkdown(social?.twitterThread ?? '')}</div>
              </div>
            </GlassCard>

            <GlassCard className="overflow-hidden">
              <div className="text-white px-5 py-3 flex items-center gap-2" style={{ background: '#0077B5' }}>
                <HiOutlineGlobe className="h-4 w-4" />
                <span className="text-sm font-semibold">LinkedIn Post</span>
              </div>
              <div className="p-5">
                <div className="text-sm whitespace-pre-wrap leading-relaxed">{renderMarkdown(social?.linkedinPost ?? '')}</div>
              </div>
            </GlassCard>

            <GlassCard className="overflow-hidden">
              <div className="text-white px-5 py-3 flex items-center gap-2" style={{ background: 'linear-gradient(to right, #7c3aed, #ec4899, #f97316)' }}>
                <HiOutlinePhotograph className="h-4 w-4" />
                <span className="text-sm font-semibold">Instagram Caption</span>
              </div>
              <div className="p-5">
                <div className="text-sm whitespace-pre-wrap leading-relaxed">{renderMarkdown(social?.instagramCaption ?? '')}</div>
              </div>
            </GlassCard>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <GlassCard className="p-5">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <HiOutlineHashtag className="h-4 w-4 text-primary" />
                  Hashtag Suggestions
                </h3>
                <div className="text-sm">{renderMarkdown(social?.hashtagSuggestions ?? '')}</div>
              </GlassCard>
              <GlassCard className="p-5">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <HiOutlineClock className="h-4 w-4 text-primary" />
                  Posting Strategy
                </h3>
                <div className="text-sm">{renderMarkdown(social?.postingStrategy ?? '')}</div>
              </GlassCard>
              <GlassCard className="p-5">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <HiOutlineTrendingUp className="h-4 w-4 text-primary" />
                  Engagement Tips
                </h3>
                <div className="text-sm">{renderMarkdown(social?.engagementTips ?? '')}</div>
              </GlassCard>
            </div>
          </div>
        )}
      </div>
    )
  }

  // ===========================================================
  // RENDER: CAMPAIGN ASSETS SCREEN
  // ===========================================================
  function renderAssets() {
    const gfx = currentCampaign?.graphics

    return (
      <div className="p-6 max-w-5xl mx-auto">
        <WorkflowStepper currentStep={4} />

        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Campaign Assets</h1>
            <p className="text-sm text-muted-foreground mt-1">Generated images and campaign summary</p>
          </div>
          <div className="flex gap-2">
            {gfx && (
              <>
                <Button variant="outline" onClick={handleGenerateGraphics} disabled={graphicsLoading} className="gap-2">
                  <HiOutlineRefresh className="h-4 w-4" />
                  Regenerate
                </Button>
                <Button onClick={handleMarkComplete} className="gap-2">
                  <HiOutlineCheck className="h-4 w-4" />
                  Mark Complete
                </Button>
              </>
            )}
          </div>
        </div>

        {graphicsLoading ? (
          <GlassCard>
            <LoadingSkeleton message="Creating brand-aligned graphics..." />
          </GlassCard>
        ) : !gfx ? (
          <GlassCard className="p-12 text-center">
            <HiOutlinePhotograph className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No graphics yet</h3>
            <p className="text-sm text-muted-foreground mb-4">Generate social posts first, then create matching graphics.</p>
            {currentCampaign?.socialContent && (
              <Button onClick={handleGenerateGraphics} disabled={graphicsLoading} className="gap-2">
                <HiOutlineLightningBolt className="h-4 w-4" />
                Generate Graphics
              </Button>
            )}
          </GlassCard>
        ) : (
          <div className="space-y-6">
            {Array.isArray(gfx?.imageUrls) && gfx.imageUrls.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {gfx.imageUrls.map((url, i) => (
                  <GlassCard key={i} className="overflow-hidden group relative">
                    <img src={url} alt={gfx?.altText ?? `Campaign graphic ${i + 1}`} className="w-full h-48 object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <a href={url} target="_blank" rel="noopener noreferrer" className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors">
                        <HiOutlineExternalLink className="h-5 w-5 text-white" />
                      </a>
                      <a href={url} download className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors">
                        <HiOutlineDownload className="h-5 w-5 text-white" />
                      </a>
                    </div>
                  </GlassCard>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <GlassCard className="p-5">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <HiOutlineEye className="h-4 w-4 text-primary" />
                  Image Description
                </h3>
                <div className="text-sm">{renderMarkdown(gfx?.imageDescription ?? '')}</div>
              </GlassCard>
              <GlassCard className="p-5">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <HiOutlineAdjustments className="h-4 w-4 text-primary" />
                  Design Rationale
                </h3>
                <div className="text-sm">{renderMarkdown(gfx?.designRationale ?? '')}</div>
              </GlassCard>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <GlassCard className="p-5">
                <h3 className="text-sm font-semibold mb-3">Alt Text</h3>
                <p className="text-sm text-muted-foreground">{gfx?.altText || '-'}</p>
              </GlassCard>
              <GlassCard className="p-5">
                <h3 className="text-sm font-semibold mb-3">Social Variants</h3>
                <div className="text-sm">{renderMarkdown(gfx?.socialVariants ?? '')}</div>
              </GlassCard>
            </div>

            <GlassCard className="p-5">
              <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                <HiOutlineClipboard className="h-4 w-4 text-primary" />
                Campaign Summary
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 rounded-lg bg-green-50">
                  <HiOutlineDocumentText className="h-5 w-5 mx-auto text-green-600 mb-1" />
                  <p className="text-xs text-muted-foreground">Blog Post</p>
                  <p className="text-sm font-semibold text-green-700">{currentCampaign?.blogDraft ? 'Done' : 'Pending'}</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-blue-50">
                  <HiOutlineChartBar className="h-5 w-5 mx-auto text-blue-600 mb-1" />
                  <p className="text-xs text-muted-foreground">SEO Analysis</p>
                  <p className="text-sm font-semibold text-blue-700">{currentCampaign?.seoAnalysis ? 'Done' : 'Pending'}</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-purple-50">
                  <HiOutlineShare className="h-5 w-5 mx-auto text-purple-600 mb-1" />
                  <p className="text-xs text-muted-foreground">Social Posts</p>
                  <p className="text-sm font-semibold text-purple-700">{currentCampaign?.socialContent ? 'Done' : 'Pending'}</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-orange-50">
                  <HiOutlinePhotograph className="h-5 w-5 mx-auto text-orange-600 mb-1" />
                  <p className="text-xs text-muted-foreground">Graphics</p>
                  <p className="text-sm font-semibold text-orange-700">{currentCampaign?.graphics ? 'Done' : 'Pending'}</p>
                </div>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    )
  }

  // ===========================================================
  // RENDER: BRAND SETTINGS
  // ===========================================================
  function renderSettings() {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">Brand Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">Configure your brand voice, visual standards, and SEO preferences</p>
        </div>

        <Tabs defaultValue="voice" className="space-y-6">
          <TabsList>
            <TabsTrigger value="voice">Voice & Tone</TabsTrigger>
            <TabsTrigger value="visual">Visual Standards</TabsTrigger>
            <TabsTrigger value="seo">SEO Preferences</TabsTrigger>
          </TabsList>

          <TabsContent value="voice" className="space-y-4">
            <GlassCard className="p-5 space-y-4">
              <div>
                <Label htmlFor="voice-desc" className="text-sm font-medium">Brand Voice Description</Label>
                <Textarea id="voice-desc" placeholder="Describe your brand's voice and personality..." value={brandSettings.voiceDescription} onChange={(e) => setBrandSettings(prev => ({ ...prev, voiceDescription: e.target.value }))} className="mt-1.5" rows={4} />
                <p className="text-xs text-muted-foreground mt-1">This will be used to guide all content generation</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Tone Adjectives</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {TONE_OPTIONS.map(tone => (
                    <ToneChip key={tone} label={tone} selected={Array.isArray(brandSettings?.toneAdjectives) && brandSettings.toneAdjectives.includes(tone)} onClick={() => setBrandSettings(prev => {
                      const current = Array.isArray(prev?.toneAdjectives) ? prev.toneAdjectives : []
                      return { ...prev, toneAdjectives: current.includes(tone) ? current.filter(t => t !== tone) : [...current, tone] }
                    })} />
                  ))}
                </div>
              </div>
            </GlassCard>
          </TabsContent>

          <TabsContent value="visual" className="space-y-4">
            <GlassCard className="p-5 space-y-4">
              <div>
                <Label htmlFor="brand-colors" className="text-sm font-medium">Brand Colors</Label>
                <Input id="brand-colors" placeholder="e.g., #FF6B00, #1A1A2E, #E94560" value={brandSettings.brandColors} onChange={(e) => setBrandSettings(prev => ({ ...prev, brandColors: e.target.value }))} className="mt-1.5" />
                <p className="text-xs text-muted-foreground mt-1">Hex codes, comma-separated</p>
              </div>
              <div>
                <Label htmlFor="font-prefs" className="text-sm font-medium">Font Preferences</Label>
                <Input id="font-prefs" placeholder="e.g., Modern sans-serif, clean headers" value={brandSettings.fontPreferences} onChange={(e) => setBrandSettings(prev => ({ ...prev, fontPreferences: e.target.value }))} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="style-notes" className="text-sm font-medium">Style Notes</Label>
                <Textarea id="style-notes" placeholder="Describe your visual style preferences..." value={brandSettings.styleNotes} onChange={(e) => setBrandSettings(prev => ({ ...prev, styleNotes: e.target.value }))} className="mt-1.5" rows={3} />
              </div>
            </GlassCard>
          </TabsContent>

          <TabsContent value="seo" className="space-y-4">
            <GlassCard className="p-5 space-y-4">
              <div>
                <Label htmlFor="default-kw" className="text-sm font-medium">Default Keyword Strategy</Label>
                <Textarea id="default-kw" placeholder="Enter your default target keywords, one per line or comma-separated..." value={brandSettings.defaultKeywords} onChange={(e) => setBrandSettings(prev => ({ ...prev, defaultKeywords: e.target.value }))} className="mt-1.5" rows={4} />
                <p className="text-xs text-muted-foreground mt-1">These keywords will be automatically included in every campaign brief</p>
              </div>
            </GlassCard>
          </TabsContent>
        </Tabs>

        <div className="mt-6 flex justify-end">
          <Button onClick={() => { saveBrandSettings(brandSettings); setStatusMessage({ type: 'success', text: 'Brand settings saved!' }) }} className="gap-2">
            <HiOutlineCheck className="h-4 w-4" />
            Save Settings
          </Button>
        </div>
      </div>
    )
  }

  // ===========================================================
  // MAIN RENDER
  // ===========================================================
  const renderScreen = () => {
    switch (currentScreen) {
      case 'dashboard': return renderDashboard()
      case 'brief': return renderBriefForm()
      case 'draft-review': return renderDraftReview()
      case 'social': return renderSocialContent()
      case 'assets': return renderAssets()
      case 'settings': return renderSettings()
      default: return renderDashboard()
    }
  }

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground font-sans">
        <div className="flex h-screen overflow-hidden">
          {renderSidebar()}

          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-3 border-b border-border bg-white/50 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                {currentCampaign && currentScreen !== 'dashboard' && currentScreen !== 'settings' && (
                  <button onClick={() => { setCurrentScreen('dashboard'); setCurrentCampaign(null) }} className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
                    <HiOutlineChevronLeft className="h-3 w-3" />
                    Back to Dashboard
                  </button>
                )}
              </div>
              <div className="flex items-center gap-4">
                {statusMessage && (
                  <div className={cn('flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all', statusMessage.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800')}>
                    {statusMessage.type === 'success' ? <HiOutlineCheck className="h-3.5 w-3.5" /> : <HiOutlineExclamationCircle className="h-3.5 w-3.5" />}
                    <span className="max-w-[300px] truncate">{statusMessage.text}</span>
                    <button onClick={() => setStatusMessage(null)}><HiOutlineX className="h-3 w-3" /></button>
                  </div>
                )}
                {activeAgentId && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
                    <HiOutlineStatusOnline className="h-3.5 w-3.5 animate-pulse" />
                    {AGENTS.find(a => a.id === activeAgentId)?.name ?? 'Processing'}
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground">Sample Data</Label>
                  <Switch id="sample-toggle" checked={sampleDataOn} onCheckedChange={setSampleDataOn} />
                </div>
              </div>
            </div>

            <ScrollArea className="flex-1">
              <div className="min-h-full" style={{ background: 'linear-gradient(135deg, hsl(30, 50%, 97%) 0%, hsl(20, 45%, 95%) 35%, hsl(40, 40%, 96%) 70%, hsl(15, 35%, 97%) 100%)' }}>
                {renderScreen()}
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
