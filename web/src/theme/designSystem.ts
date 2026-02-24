/**
 * eBot UI/UX Design System - Ant Design Theme Configuration
 *
 * Design Tokens based on eBot Design System:
 * - Dark-first UI
 * - Modern, minimal, professional
 * - Mobile-first responsive
 */

import type { ThemeConfig } from 'antd';

// ============================================
// DESIGN TOKENS
// ============================================

export const designTokens = {
  // Background Colors
  colors: {
    // Canvas (Background)
    canvas: '#0A0E14',
    canvasSecondary: '#0D1117',
    canvasTertiary: '#161B22',
    canvasElevated: '#1C2128',

    // Accent Colors
    accentPrimary: '#E85A4F',      // Coral Red
    accentPrimaryHover: '#D94A3F',
    accentSecondary: '#2DD4BF',    // Teal
    accentSecondaryHover: '#14B8A6',

    // Text Colors
    textPrimary: '#F0F6FC',
    textSecondary: '#8B949E',
    textMuted: '#6E7681',
    textDisabled: '#484F58',

    // Border Colors
    border: 'rgba(255, 255, 255, 0.1)',
    borderStrong: 'rgba(255, 255, 255, 0.2)',

    // Status Colors
    success: '#3FB950',
    successBg: 'rgba(63, 185, 80, 0.15)',
    warning: '#D29922',
    warningBg: 'rgba(210, 153, 34, 0.15)',
    error: '#F85149',
    errorBg: 'rgba(248, 81, 73, 0.15)',
    info: '#58A6FF',
    infoBg: 'rgba(88, 166, 255, 0.15)',

    // Semantic
    link: '#58A6FF',
    linkHover: '#79C0FF',
  },

  // Typography
  typography: {
    fontFamily: {
      display: "'Newsreader', Georgia, 'Times New Roman', serif",
      ui: "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      mono: "'IBM Plex Mono', 'Fira Code', monospace",
    },
    fontSize: {
      display: 48,
      h1: 32,
      h2: 24,
      h3: 20,
      h4: 16,
      body: 14,
      small: 12,
      tiny: 10,
    },
    fontWeight: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.75,
    },
  },

  // Spacing (4px base)
  spacing: {
    0: 0,
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 20,
    6: 24,
    8: 32,
    10: 40,
    12: 48,
    16: 64,
  },

  // Border Radius
  borderRadius: {
    none: 0,
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    '2xl': 24,
    full: 9999,
  },

  // Shadows
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.5)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.5), 0 2px 4px -2px rgba(0, 0, 0, 0.5)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.5), 0 4px 6px -4px rgba(0, 0, 0, 0.5)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5)',
  },

  // Transitions
  transitions: {
    fast: '150ms ease',
    normal: '200ms ease',
    slow: '300ms ease',
  },
};

// ============================================
// ANT DESIGN DARK THEME
// ============================================

export const darkTheme: ThemeConfig = {
  token: {
    // Primary brand color
    colorPrimary: designTokens.colors.accentPrimary,
    colorPrimaryHover: designTokens.colors.accentPrimaryHover,
    colorPrimaryBg: 'rgba(232, 90, 79, 0.15)',
    colorPrimaryBgHover: 'rgba(232, 90, 79, 0.25)',

    // Background colors
    colorBgContainer: designTokens.colors.canvasTertiary,
    colorBgElevated: designTokens.colors.canvasElevated,
    colorBgLayout: designTokens.colors.canvas,
    colorBgSpotlight: designTokens.colors.canvasSecondary,
    colorBgMask: 'rgba(0, 0, 0, 0.7)',

    // Text colors
    colorText: designTokens.colors.textPrimary,
    colorTextSecondary: designTokens.colors.textSecondary,
    colorTextTertiary: designTokens.colors.textMuted,
    colorTextQuaternary: designTokens.colors.textDisabled,
    colorTextDescription: designTokens.colors.textSecondary,
    colorTextPlaceholder: designTokens.colors.textMuted,
    colorTextDisabled: designTokens.colors.textDisabled,

    // Border colors
    colorBorder: designTokens.colors.border,
    colorBorderSecondary: designTokens.colors.border,

    // Status colors
    colorSuccess: designTokens.colors.success,
    colorSuccessBg: designTokens.colors.successBg,
    colorWarning: designTokens.colors.warning,
    colorWarningBg: designTokens.colors.warningBg,
    colorError: designTokens.colors.error,
    colorErrorBg: designTokens.colors.errorBg,
    colorInfo: designTokens.colors.info,
    colorInfoBg: designTokens.colors.infoBg,

    // Link
    colorLink: designTokens.colors.link,
    colorLinkHover: designTokens.colors.linkHover,

    // Typography
    fontFamily: designTokens.typography.fontFamily.ui,
    fontSize: designTokens.typography.fontSize.body,
    fontSizeHeading1: designTokens.typography.fontSize.h1,
    fontSizeHeading2: designTokens.typography.fontSize.h2,
    fontSizeHeading3: designTokens.typography.fontSize.h3,
    fontSizeHeading4: designTokens.typography.fontSize.h4,
    fontSizeHeading5: designTokens.typography.fontSize.body,
    fontSizeSM: designTokens.typography.fontSize.small,
    fontSizeLG: designTokens.typography.fontSize.h4,
    fontSizeXL: designTokens.typography.fontSize.h3,

    // Line height
    lineHeight: designTokens.typography.lineHeight.normal,

    // Border radius
    borderRadius: designTokens.borderRadius.md,
    borderRadiusLG: designTokens.borderRadius.lg,
    borderRadiusSM: designTokens.borderRadius.sm,
    borderRadiusXS: designTokens.borderRadius.sm,

    // Spacing
    padding: designTokens.spacing[4],
    paddingLG: designTokens.spacing[6],
    paddingSM: designTokens.spacing[3],
    paddingXS: designTokens.spacing[2],
    paddingXXS: designTokens.spacing[1],
    margin: designTokens.spacing[4],
    marginLG: designTokens.spacing[6],
    marginSM: designTokens.spacing[3],
    marginXS: designTokens.spacing[2],
    marginXXS: designTokens.spacing[1],

    // Control
    controlHeight: 40,
    controlHeightLG: 48,
    controlHeightSM: 32,
    controlHeightXS: 24,

    // Motion
    motionDurationFast: '150ms',
    motionDurationMid: '200ms',
    motionDurationSlow: '300ms',

    // Box shadow
    boxShadow: designTokens.shadows.md,
    boxShadowSecondary: designTokens.shadows.lg,
  },

  components: {
    // Layout
    Layout: {
      headerBg: designTokens.colors.canvasSecondary,
      siderBg: designTokens.colors.canvasSecondary,
      bodyBg: designTokens.colors.canvas,
      footerBg: designTokens.colors.canvasSecondary,
    },

    // Menu
    Menu: {
      itemBg: 'transparent',
      itemSelectedBg: 'rgba(232, 90, 79, 0.15)',
      itemSelectedColor: designTokens.colors.accentPrimary,
      itemHoverBg: 'rgba(255, 255, 255, 0.05)',
      itemColor: designTokens.colors.textSecondary,
      itemActiveBg: 'rgba(232, 90, 79, 0.1)',
      subMenuItemBg: 'transparent',
      darkItemBg: 'transparent',
      darkItemSelectedBg: 'rgba(232, 90, 79, 0.15)',
      darkItemSelectedColor: designTokens.colors.accentPrimary,
      darkItemHoverBg: 'rgba(255, 255, 255, 0.05)',
      darkItemColor: designTokens.colors.textSecondary,
    },

    // Card
    Card: {
      colorBgContainer: designTokens.colors.canvasTertiary,
      colorBorderSecondary: designTokens.colors.border,
      paddingLG: designTokens.spacing[6],
      borderRadiusLG: designTokens.borderRadius.xl,
    },

    // Table
    Table: {
      colorBgContainer: designTokens.colors.canvasTertiary,
      headerBg: designTokens.colors.canvasSecondary,
      headerColor: designTokens.colors.textSecondary,
      headerSortActiveBg: designTokens.colors.canvasSecondary,
      headerSortHoverBg: designTokens.colors.canvasElevated,
      rowHoverBg: 'rgba(255, 255, 255, 0.03)',
      rowSelectedBg: 'rgba(232, 90, 79, 0.08)',
      rowSelectedHoverBg: 'rgba(232, 90, 79, 0.12)',
      borderColor: designTokens.colors.border,
      cellPaddingBlock: designTokens.spacing[4],
      cellPaddingInline: designTokens.spacing[4],
    },

    // Button
    Button: {
      borderRadius: designTokens.borderRadius.md,
      controlHeight: 40,
      controlHeightLG: 48,
      controlHeightSM: 32,
      paddingInline: designTokens.spacing[4],
      paddingInlineLG: designTokens.spacing[6],
      paddingInlineSM: designTokens.spacing[3],
      defaultBg: 'transparent',
      defaultBorderColor: designTokens.colors.border,
      defaultColor: designTokens.colors.textPrimary,
      defaultHoverBg: 'rgba(255, 255, 255, 0.05)',
      defaultHoverBorderColor: designTokens.colors.borderStrong,
      defaultHoverColor: designTokens.colors.textPrimary,
      primaryColor: '#ffffff',
      primaryShadow: 'none',
      defaultShadow: 'none',
      dangerShadow: 'none',
    },

    // Input
    Input: {
      colorBgContainer: designTokens.colors.canvasElevated,
      colorBorder: designTokens.colors.border,
      hoverBorderColor: designTokens.colors.borderStrong,
      activeBorderColor: designTokens.colors.accentPrimary,
      activeShadow: `0 0 0 2px rgba(232, 90, 79, 0.2)`,
      paddingBlock: designTokens.spacing[2],
      paddingInline: designTokens.spacing[3],
      borderRadius: designTokens.borderRadius.md,
    },

    // Select
    Select: {
      colorBgContainer: designTokens.colors.canvasElevated,
      colorBgElevated: designTokens.colors.canvasElevated,
      colorBorder: designTokens.colors.border,
      optionSelectedBg: 'rgba(232, 90, 79, 0.15)',
      optionActiveBg: 'rgba(255, 255, 255, 0.05)',
      borderRadius: designTokens.borderRadius.md,
    },

    // Modal
    Modal: {
      contentBg: designTokens.colors.canvasTertiary,
      headerBg: designTokens.colors.canvasTertiary,
      footerBg: designTokens.colors.canvasTertiary,
      titleColor: designTokens.colors.textPrimary,
      borderRadiusLG: designTokens.borderRadius.xl,
    },

    // Drawer
    Drawer: {
      colorBgElevated: designTokens.colors.canvasTertiary,
    },

    // Tag
    Tag: {
      borderRadiusSM: designTokens.borderRadius.sm,
      defaultBg: 'rgba(255, 255, 255, 0.05)',
      defaultColor: designTokens.colors.textSecondary,
    },

    // Badge
    Badge: {
      colorBgContainer: designTokens.colors.accentPrimary,
    },

    // Tabs
    Tabs: {
      itemColor: designTokens.colors.textSecondary,
      itemSelectedColor: designTokens.colors.accentPrimary,
      itemHoverColor: designTokens.colors.textPrimary,
      inkBarColor: designTokens.colors.accentPrimary,
      cardBg: designTokens.colors.canvasTertiary,
    },

    // Tooltip
    Tooltip: {
      colorBgSpotlight: designTokens.colors.canvasElevated,
      colorTextLightSolid: designTokens.colors.textPrimary,
    },

    // Popover
    Popover: {
      colorBgElevated: designTokens.colors.canvasElevated,
    },

    // Dropdown
    Dropdown: {
      colorBgElevated: designTokens.colors.canvasElevated,
      controlItemBgHover: 'rgba(255, 255, 255, 0.05)',
      controlItemBgActive: 'rgba(232, 90, 79, 0.15)',
    },

    // Form
    Form: {
      labelColor: designTokens.colors.textSecondary,
      verticalLabelPadding: `0 0 ${designTokens.spacing[2]}px`,
    },

    // Pagination
    Pagination: {
      itemActiveBg: designTokens.colors.accentPrimary,
      itemBg: 'transparent',
      itemInputBg: designTokens.colors.canvasElevated,
    },

    // Descriptions
    Descriptions: {
      labelBg: designTokens.colors.canvasSecondary,
      contentColor: designTokens.colors.textPrimary,
      titleColor: designTokens.colors.textPrimary,
    },

    // Alert
    Alert: {
      colorInfoBg: designTokens.colors.infoBg,
      colorInfoBorder: 'transparent',
      colorSuccessBg: designTokens.colors.successBg,
      colorSuccessBorder: 'transparent',
      colorWarningBg: designTokens.colors.warningBg,
      colorWarningBorder: 'transparent',
      colorErrorBg: designTokens.colors.errorBg,
      colorErrorBorder: 'transparent',
    },

    // Message
    Message: {
      contentBg: designTokens.colors.canvasElevated,
    },

    // Notification
    Notification: {
      colorBgElevated: designTokens.colors.canvasElevated,
    },

    // Progress
    Progress: {
      defaultColor: designTokens.colors.accentPrimary,
      remainingColor: designTokens.colors.border,
    },

    // Spin
    Spin: {
      colorPrimary: designTokens.colors.accentPrimary,
    },

    // Skeleton
    Skeleton: {
      gradientFromColor: designTokens.colors.canvasSecondary,
      gradientToColor: designTokens.colors.canvasElevated,
    },

    // Empty
    Empty: {
      colorTextDescription: designTokens.colors.textMuted,
    },

    // Avatar
    Avatar: {
      colorBgBase: designTokens.colors.canvasElevated,
    },

    // Statistic
    Statistic: {
      titleFontSize: designTokens.typography.fontSize.small,
      contentFontSize: designTokens.typography.fontSize.h2,
    },

    // Divider
    Divider: {
      colorSplit: designTokens.colors.border,
    },

    // Steps
    Steps: {
      colorPrimary: designTokens.colors.accentPrimary,
    },

    // Timeline
    Timeline: {
      dotBg: designTokens.colors.canvasTertiary,
    },

    // Upload
    Upload: {
      colorBgContainer: designTokens.colors.canvasElevated,
      colorBorder: designTokens.colors.border,
    },

    // DatePicker
    DatePicker: {
      colorBgContainer: designTokens.colors.canvasElevated,
      colorBgElevated: designTokens.colors.canvasElevated,
    },

    // Checkbox
    Checkbox: {
      colorBgContainer: 'transparent',
      colorBorder: designTokens.colors.border,
    },

    // Radio
    Radio: {
      colorBgContainer: 'transparent',
      colorBorder: designTokens.colors.border,
    },

    // Switch
    Switch: {
      colorPrimary: designTokens.colors.accentPrimary,
      colorPrimaryHover: designTokens.colors.accentPrimaryHover,
    },

    // Slider
    Slider: {
      colorPrimary: designTokens.colors.accentPrimary,
      colorPrimaryBorderHover: designTokens.colors.accentPrimaryHover,
      railBg: designTokens.colors.border,
      railHoverBg: designTokens.colors.borderStrong,
      trackBg: designTokens.colors.accentPrimary,
      trackHoverBg: designTokens.colors.accentPrimaryHover,
      handleColor: designTokens.colors.accentPrimary,
    },

    // Rate
    Rate: {
      starColor: designTokens.colors.warning,
    },

    // Collapse
    Collapse: {
      headerBg: designTokens.colors.canvasSecondary,
      contentBg: designTokens.colors.canvasTertiary,
    },

    // Segmented
    Segmented: {
      itemActiveBg: designTokens.colors.canvasElevated,
      itemSelectedBg: designTokens.colors.canvasElevated,
      trackBg: designTokens.colors.canvasSecondary,
    },
  },
};

// Export for use in components
export default darkTheme;
