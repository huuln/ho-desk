/**
 * eBot UI/UX Design System - Ant Design Theme Configuration
 *
 * Design Tokens based on eBot Design System:
 * - Dark-first UI
 * - Modern, minimal, professional
 * - Mobile-first responsive
 */

import { theme, type ThemeConfig } from 'antd';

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

// ============================================
// LIGHT PROFESSIONAL THEME
// ============================================

export const lightProTheme: ThemeConfig = {
  algorithm: theme.defaultAlgorithm,
  token: {
    colorPrimary: '#1677FF',
    colorPrimaryHover: '#4096FF',
    colorPrimaryBg: 'rgba(22, 119, 255, 0.08)',
    colorPrimaryBgHover: 'rgba(22, 119, 255, 0.15)',

    colorBgContainer: '#FFFFFF',
    colorBgElevated: '#FFFFFF',
    colorBgLayout: '#F5F5F5',
    colorBgSpotlight: '#FAFAFA',
    colorBgMask: 'rgba(0, 0, 0, 0.45)',

    colorText: '#1F1F1F',
    colorTextSecondary: '#595959',
    colorTextTertiary: '#8C8C8C',
    colorTextQuaternary: '#BFBFBF',
    colorTextDescription: '#595959',
    colorTextPlaceholder: '#BFBFBF',
    colorTextDisabled: '#D9D9D9',

    colorBorder: '#D9D9D9',
    colorBorderSecondary: '#F0F0F0',

    colorSuccess: '#52C41A',
    colorSuccessBg: '#F6FFED',
    colorWarning: '#FAAD14',
    colorWarningBg: '#FFFBE6',
    colorError: '#FF4D4F',
    colorErrorBg: '#FFF2F0',
    colorInfo: '#1677FF',
    colorInfoBg: '#E6F4FF',

    colorLink: '#1677FF',
    colorLinkHover: '#4096FF',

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

    lineHeight: designTokens.typography.lineHeight.normal,

    borderRadius: designTokens.borderRadius.md,
    borderRadiusLG: designTokens.borderRadius.lg,
    borderRadiusSM: designTokens.borderRadius.sm,
    borderRadiusXS: designTokens.borderRadius.sm,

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

    controlHeight: 40,
    controlHeightLG: 48,
    controlHeightSM: 32,
    controlHeightXS: 24,

    motionDurationFast: '150ms',
    motionDurationMid: '200ms',
    motionDurationSlow: '300ms',

    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03), 0 1px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px 0 rgba(0, 0, 0, 0.02)',
    boxShadowSecondary: '0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)',
  },

  components: {
    Layout: {
      headerBg: '#FFFFFF',
      siderBg: '#FFFFFF',
      bodyBg: '#F5F5F5',
      footerBg: '#FAFAFA',
    },
    Menu: {
      itemBg: 'transparent',
      itemSelectedBg: 'rgba(22, 119, 255, 0.08)',
      itemSelectedColor: '#1677FF',
      itemHoverBg: 'rgba(0, 0, 0, 0.04)',
      itemColor: '#595959',
      itemActiveBg: 'rgba(22, 119, 255, 0.06)',
      subMenuItemBg: 'transparent',
    },
    Card: {
      colorBgContainer: '#FFFFFF',
      colorBorderSecondary: '#F0F0F0',
      paddingLG: designTokens.spacing[6],
      borderRadiusLG: designTokens.borderRadius.xl,
    },
    Table: {
      colorBgContainer: '#FFFFFF',
      headerBg: '#FAFAFA',
      headerColor: '#595959',
      headerSortActiveBg: '#F0F0F0',
      headerSortHoverBg: '#F0F0F0',
      rowHoverBg: 'rgba(0, 0, 0, 0.02)',
      rowSelectedBg: 'rgba(22, 119, 255, 0.06)',
      rowSelectedHoverBg: 'rgba(22, 119, 255, 0.1)',
      borderColor: '#F0F0F0',
      cellPaddingBlock: designTokens.spacing[4],
      cellPaddingInline: designTokens.spacing[4],
    },
    Button: {
      borderRadius: designTokens.borderRadius.md,
      controlHeight: 40,
      controlHeightLG: 48,
      controlHeightSM: 32,
      paddingInline: designTokens.spacing[4],
      paddingInlineLG: designTokens.spacing[6],
      paddingInlineSM: designTokens.spacing[3],
      primaryColor: '#FFFFFF',
      primaryShadow: 'none',
      defaultShadow: 'none',
      dangerShadow: 'none',
    },
    Input: {
      colorBgContainer: '#FFFFFF',
      paddingBlock: designTokens.spacing[2],
      paddingInline: designTokens.spacing[3],
      borderRadius: designTokens.borderRadius.md,
    },
    Select: {
      colorBgContainer: '#FFFFFF',
      colorBgElevated: '#FFFFFF',
      optionSelectedBg: 'rgba(22, 119, 255, 0.08)',
      borderRadius: designTokens.borderRadius.md,
    },
    Modal: {
      contentBg: '#FFFFFF',
      headerBg: '#FFFFFF',
      footerBg: '#FFFFFF',
      borderRadiusLG: designTokens.borderRadius.xl,
    },
    Drawer: {
      colorBgElevated: '#FFFFFF',
    },
    Tag: {
      borderRadiusSM: designTokens.borderRadius.sm,
      defaultBg: '#FAFAFA',
      defaultColor: '#595959',
    },
    Badge: {
      colorBgContainer: '#1677FF',
    },
    Tabs: {
      itemColor: '#595959',
      itemSelectedColor: '#1677FF',
      itemHoverColor: '#1F1F1F',
      inkBarColor: '#1677FF',
      cardBg: '#FAFAFA',
    },
    Tooltip: {
      colorBgSpotlight: 'rgba(0, 0, 0, 0.85)',
      colorTextLightSolid: '#FFFFFF',
    },
    Popover: {
      colorBgElevated: '#FFFFFF',
    },
    Dropdown: {
      colorBgElevated: '#FFFFFF',
      controlItemBgHover: 'rgba(0, 0, 0, 0.04)',
      controlItemBgActive: 'rgba(22, 119, 255, 0.08)',
    },
    Form: {
      labelColor: '#595959',
      verticalLabelPadding: `0 0 ${designTokens.spacing[2]}px`,
    },
    Pagination: {
      itemActiveBg: '#1677FF',
      itemBg: 'transparent',
      itemInputBg: '#FFFFFF',
    },
    Descriptions: {
      labelBg: '#FAFAFA',
      contentColor: '#1F1F1F',
      titleColor: '#1F1F1F',
    },
    Alert: {
      colorInfoBg: '#E6F4FF',
      colorInfoBorder: '#91CAFF',
      colorSuccessBg: '#F6FFED',
      colorSuccessBorder: '#B7EB8F',
      colorWarningBg: '#FFFBE6',
      colorWarningBorder: '#FFE58F',
      colorErrorBg: '#FFF2F0',
      colorErrorBorder: '#FFCCC7',
    },
    Message: {
      contentBg: '#FFFFFF',
    },
    Notification: {
      colorBgElevated: '#FFFFFF',
    },
    Progress: {
      defaultColor: '#1677FF',
      remainingColor: '#F0F0F0',
    },
    Spin: {
      colorPrimary: '#1677FF',
    },
    Skeleton: {
      gradientFromColor: '#F0F0F0',
      gradientToColor: '#E0E0E0',
    },
    Empty: {
      colorTextDescription: '#8C8C8C',
    },
    Avatar: {
      colorBgBase: '#F0F0F0',
    },
    Statistic: {
      titleFontSize: designTokens.typography.fontSize.small,
      contentFontSize: designTokens.typography.fontSize.h2,
    },
    Divider: {
      colorSplit: '#F0F0F0',
    },
    Steps: {
      colorPrimary: '#1677FF',
    },
    Timeline: {
      dotBg: '#FFFFFF',
    },
    Upload: {
      colorBgContainer: '#FAFAFA',
      colorBorder: '#D9D9D9',
    },
    DatePicker: {
      colorBgContainer: '#FFFFFF',
      colorBgElevated: '#FFFFFF',
    },
    Checkbox: {
      colorBgContainer: '#FFFFFF',
      colorBorder: '#D9D9D9',
    },
    Radio: {
      colorBgContainer: '#FFFFFF',
      colorBorder: '#D9D9D9',
    },
    Switch: {
      colorPrimary: '#1677FF',
      colorPrimaryHover: '#4096FF',
    },
    Collapse: {
      headerBg: '#FAFAFA',
      contentBg: '#FFFFFF',
    },
    Segmented: {
      itemActiveBg: '#FFFFFF',
      itemSelectedBg: '#FFFFFF',
      trackBg: '#F0F0F0',
    },
  },
};

// ============================================
// OCEAN BLUE DARK THEME
// ============================================

export const oceanBlueTheme: ThemeConfig = {
  token: {
    colorPrimary: '#5090D3',
    colorPrimaryHover: '#6BA3DE',
    colorPrimaryBg: 'rgba(80, 144, 211, 0.15)',
    colorPrimaryBgHover: 'rgba(80, 144, 211, 0.25)',

    colorBgContainer: '#132F4C',
    colorBgElevated: '#173A5E',
    colorBgLayout: '#0B1929',
    colorBgSpotlight: '#0F2744',
    colorBgMask: 'rgba(0, 0, 0, 0.7)',

    colorText: '#E7EBF0',
    colorTextSecondary: '#AAB4BE',
    colorTextTertiary: '#7B8794',
    colorTextQuaternary: '#56616B',
    colorTextDescription: '#AAB4BE',
    colorTextPlaceholder: '#7B8794',
    colorTextDisabled: '#56616B',

    colorBorder: 'rgba(255, 255, 255, 0.12)',
    colorBorderSecondary: 'rgba(255, 255, 255, 0.08)',

    colorSuccess: '#4CAF50',
    colorSuccessBg: 'rgba(76, 175, 80, 0.15)',
    colorWarning: '#FFB74D',
    colorWarningBg: 'rgba(255, 183, 77, 0.15)',
    colorError: '#EF5350',
    colorErrorBg: 'rgba(239, 83, 80, 0.15)',
    colorInfo: '#5090D3',
    colorInfoBg: 'rgba(80, 144, 211, 0.15)',

    colorLink: '#66B2FF',
    colorLinkHover: '#99CCF3',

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

    lineHeight: designTokens.typography.lineHeight.normal,

    borderRadius: designTokens.borderRadius.md,
    borderRadiusLG: designTokens.borderRadius.lg,
    borderRadiusSM: designTokens.borderRadius.sm,
    borderRadiusXS: designTokens.borderRadius.sm,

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

    controlHeight: 40,
    controlHeightLG: 48,
    controlHeightSM: 32,
    controlHeightXS: 24,

    motionDurationFast: '150ms',
    motionDurationMid: '200ms',
    motionDurationSlow: '300ms',

    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.4), 0 2px 4px -2px rgba(0, 0, 0, 0.4)',
    boxShadowSecondary: '0 10px 15px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -4px rgba(0, 0, 0, 0.4)',
  },

  components: {
    Layout: {
      headerBg: '#0F2744',
      siderBg: '#0F2744',
      bodyBg: '#0B1929',
      footerBg: '#0F2744',
    },
    Menu: {
      itemBg: 'transparent',
      itemSelectedBg: 'rgba(80, 144, 211, 0.15)',
      itemSelectedColor: '#5090D3',
      itemHoverBg: 'rgba(255, 255, 255, 0.05)',
      itemColor: '#AAB4BE',
      itemActiveBg: 'rgba(80, 144, 211, 0.1)',
      subMenuItemBg: 'transparent',
      darkItemBg: 'transparent',
      darkItemSelectedBg: 'rgba(80, 144, 211, 0.15)',
      darkItemSelectedColor: '#5090D3',
      darkItemHoverBg: 'rgba(255, 255, 255, 0.05)',
      darkItemColor: '#AAB4BE',
    },
    Card: {
      colorBgContainer: '#132F4C',
      colorBorderSecondary: 'rgba(255, 255, 255, 0.08)',
      paddingLG: designTokens.spacing[6],
      borderRadiusLG: designTokens.borderRadius.xl,
    },
    Table: {
      colorBgContainer: '#132F4C',
      headerBg: '#0F2744',
      headerColor: '#AAB4BE',
      headerSortActiveBg: '#0F2744',
      headerSortHoverBg: '#173A5E',
      rowHoverBg: 'rgba(255, 255, 255, 0.03)',
      rowSelectedBg: 'rgba(80, 144, 211, 0.08)',
      rowSelectedHoverBg: 'rgba(80, 144, 211, 0.12)',
      borderColor: 'rgba(255, 255, 255, 0.08)',
      cellPaddingBlock: designTokens.spacing[4],
      cellPaddingInline: designTokens.spacing[4],
    },
    Button: {
      borderRadius: designTokens.borderRadius.md,
      controlHeight: 40,
      controlHeightLG: 48,
      controlHeightSM: 32,
      paddingInline: designTokens.spacing[4],
      paddingInlineLG: designTokens.spacing[6],
      paddingInlineSM: designTokens.spacing[3],
      defaultBg: 'transparent',
      defaultBorderColor: 'rgba(255, 255, 255, 0.12)',
      defaultColor: '#E7EBF0',
      defaultHoverBg: 'rgba(255, 255, 255, 0.05)',
      defaultHoverBorderColor: 'rgba(255, 255, 255, 0.2)',
      defaultHoverColor: '#E7EBF0',
      primaryColor: '#FFFFFF',
      primaryShadow: 'none',
      defaultShadow: 'none',
      dangerShadow: 'none',
    },
    Input: {
      colorBgContainer: '#173A5E',
      colorBorder: 'rgba(255, 255, 255, 0.12)',
      hoverBorderColor: 'rgba(255, 255, 255, 0.2)',
      activeBorderColor: '#5090D3',
      activeShadow: '0 0 0 2px rgba(80, 144, 211, 0.2)',
      paddingBlock: designTokens.spacing[2],
      paddingInline: designTokens.spacing[3],
      borderRadius: designTokens.borderRadius.md,
    },
    Select: {
      colorBgContainer: '#173A5E',
      colorBgElevated: '#173A5E',
      colorBorder: 'rgba(255, 255, 255, 0.12)',
      optionSelectedBg: 'rgba(80, 144, 211, 0.15)',
      optionActiveBg: 'rgba(255, 255, 255, 0.05)',
      borderRadius: designTokens.borderRadius.md,
    },
    Modal: {
      contentBg: '#132F4C',
      headerBg: '#132F4C',
      footerBg: '#132F4C',
      titleColor: '#E7EBF0',
      borderRadiusLG: designTokens.borderRadius.xl,
    },
    Drawer: {
      colorBgElevated: '#132F4C',
    },
    Tag: {
      borderRadiusSM: designTokens.borderRadius.sm,
      defaultBg: 'rgba(255, 255, 255, 0.05)',
      defaultColor: '#AAB4BE',
    },
    Badge: {
      colorBgContainer: '#5090D3',
    },
    Tabs: {
      itemColor: '#AAB4BE',
      itemSelectedColor: '#5090D3',
      itemHoverColor: '#E7EBF0',
      inkBarColor: '#5090D3',
      cardBg: '#132F4C',
    },
    Tooltip: {
      colorBgSpotlight: '#173A5E',
      colorTextLightSolid: '#E7EBF0',
    },
    Popover: {
      colorBgElevated: '#173A5E',
    },
    Dropdown: {
      colorBgElevated: '#173A5E',
      controlItemBgHover: 'rgba(255, 255, 255, 0.05)',
      controlItemBgActive: 'rgba(80, 144, 211, 0.15)',
    },
    Form: {
      labelColor: '#AAB4BE',
      verticalLabelPadding: `0 0 ${designTokens.spacing[2]}px`,
    },
    Pagination: {
      itemActiveBg: '#5090D3',
      itemBg: 'transparent',
      itemInputBg: '#173A5E',
    },
    Descriptions: {
      labelBg: '#0F2744',
      contentColor: '#E7EBF0',
      titleColor: '#E7EBF0',
    },
    Alert: {
      colorInfoBg: 'rgba(80, 144, 211, 0.15)',
      colorInfoBorder: 'transparent',
      colorSuccessBg: 'rgba(76, 175, 80, 0.15)',
      colorSuccessBorder: 'transparent',
      colorWarningBg: 'rgba(255, 183, 77, 0.15)',
      colorWarningBorder: 'transparent',
      colorErrorBg: 'rgba(239, 83, 80, 0.15)',
      colorErrorBorder: 'transparent',
    },
    Message: {
      contentBg: '#173A5E',
    },
    Notification: {
      colorBgElevated: '#173A5E',
    },
    Progress: {
      defaultColor: '#5090D3',
      remainingColor: 'rgba(255, 255, 255, 0.08)',
    },
    Spin: {
      colorPrimary: '#5090D3',
    },
    Skeleton: {
      gradientFromColor: '#0F2744',
      gradientToColor: '#173A5E',
    },
    Empty: {
      colorTextDescription: '#7B8794',
    },
    Avatar: {
      colorBgBase: '#173A5E',
    },
    Statistic: {
      titleFontSize: designTokens.typography.fontSize.small,
      contentFontSize: designTokens.typography.fontSize.h2,
    },
    Divider: {
      colorSplit: 'rgba(255, 255, 255, 0.08)',
    },
    Steps: {
      colorPrimary: '#5090D3',
    },
    Timeline: {
      dotBg: '#132F4C',
    },
    Upload: {
      colorBgContainer: '#173A5E',
      colorBorder: 'rgba(255, 255, 255, 0.12)',
    },
    DatePicker: {
      colorBgContainer: '#173A5E',
      colorBgElevated: '#173A5E',
    },
    Checkbox: {
      colorBgContainer: 'transparent',
      colorBorder: 'rgba(255, 255, 255, 0.12)',
    },
    Radio: {
      colorBgContainer: 'transparent',
      colorBorder: 'rgba(255, 255, 255, 0.12)',
    },
    Switch: {
      colorPrimary: '#5090D3',
      colorPrimaryHover: '#6BA3DE',
    },
    Collapse: {
      headerBg: '#0F2744',
      contentBg: '#132F4C',
    },
    Segmented: {
      itemActiveBg: '#173A5E',
      itemSelectedBg: '#173A5E',
      trackBg: '#0F2744',
    },
  },
};

// ============================================
// GREEN NATURE DARK THEME
// ============================================

export const greenNatureTheme: ThemeConfig = {
  token: {
    colorPrimary: '#4CAF50',
    colorPrimaryHover: '#66BB6A',
    colorPrimaryBg: 'rgba(76, 175, 80, 0.15)',
    colorPrimaryBgHover: 'rgba(76, 175, 80, 0.25)',

    colorBgContainer: '#1A2E1A',
    colorBgElevated: '#1F3A1F',
    colorBgLayout: '#0F1F0F',
    colorBgSpotlight: '#142814',
    colorBgMask: 'rgba(0, 0, 0, 0.7)',

    colorText: '#E8F5E9',
    colorTextSecondary: '#A5C8A7',
    colorTextTertiary: '#7DA37F',
    colorTextQuaternary: '#5A7D5C',
    colorTextDescription: '#A5C8A7',
    colorTextPlaceholder: '#7DA37F',
    colorTextDisabled: '#5A7D5C',

    colorBorder: 'rgba(255, 255, 255, 0.1)',
    colorBorderSecondary: 'rgba(255, 255, 255, 0.06)',

    colorSuccess: '#66BB6A',
    colorSuccessBg: 'rgba(102, 187, 106, 0.15)',
    colorWarning: '#FFB74D',
    colorWarningBg: 'rgba(255, 183, 77, 0.15)',
    colorError: '#EF5350',
    colorErrorBg: 'rgba(239, 83, 80, 0.15)',
    colorInfo: '#42A5F5',
    colorInfoBg: 'rgba(66, 165, 245, 0.15)',

    colorLink: '#81C784',
    colorLinkHover: '#A5D6A7',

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

    lineHeight: designTokens.typography.lineHeight.normal,

    borderRadius: designTokens.borderRadius.md,
    borderRadiusLG: designTokens.borderRadius.lg,
    borderRadiusSM: designTokens.borderRadius.sm,
    borderRadiusXS: designTokens.borderRadius.sm,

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

    controlHeight: 40,
    controlHeightLG: 48,
    controlHeightSM: 32,
    controlHeightXS: 24,

    motionDurationFast: '150ms',
    motionDurationMid: '200ms',
    motionDurationSlow: '300ms',

    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.4), 0 2px 4px -2px rgba(0, 0, 0, 0.4)',
    boxShadowSecondary: '0 10px 15px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -4px rgba(0, 0, 0, 0.4)',
  },

  components: {
    Layout: {
      headerBg: '#142814',
      siderBg: '#142814',
      bodyBg: '#0F1F0F',
      footerBg: '#142814',
    },
    Menu: {
      itemBg: 'transparent',
      itemSelectedBg: 'rgba(76, 175, 80, 0.15)',
      itemSelectedColor: '#4CAF50',
      itemHoverBg: 'rgba(255, 255, 255, 0.05)',
      itemColor: '#A5C8A7',
      itemActiveBg: 'rgba(76, 175, 80, 0.1)',
      subMenuItemBg: 'transparent',
      darkItemBg: 'transparent',
      darkItemSelectedBg: 'rgba(76, 175, 80, 0.15)',
      darkItemSelectedColor: '#4CAF50',
      darkItemHoverBg: 'rgba(255, 255, 255, 0.05)',
      darkItemColor: '#A5C8A7',
    },
    Card: {
      colorBgContainer: '#1A2E1A',
      colorBorderSecondary: 'rgba(255, 255, 255, 0.06)',
      paddingLG: designTokens.spacing[6],
      borderRadiusLG: designTokens.borderRadius.xl,
    },
    Table: {
      colorBgContainer: '#1A2E1A',
      headerBg: '#142814',
      headerColor: '#A5C8A7',
      headerSortActiveBg: '#142814',
      headerSortHoverBg: '#1F3A1F',
      rowHoverBg: 'rgba(255, 255, 255, 0.03)',
      rowSelectedBg: 'rgba(76, 175, 80, 0.08)',
      rowSelectedHoverBg: 'rgba(76, 175, 80, 0.12)',
      borderColor: 'rgba(255, 255, 255, 0.06)',
      cellPaddingBlock: designTokens.spacing[4],
      cellPaddingInline: designTokens.spacing[4],
    },
    Button: {
      borderRadius: designTokens.borderRadius.md,
      controlHeight: 40,
      controlHeightLG: 48,
      controlHeightSM: 32,
      paddingInline: designTokens.spacing[4],
      paddingInlineLG: designTokens.spacing[6],
      paddingInlineSM: designTokens.spacing[3],
      defaultBg: 'transparent',
      defaultBorderColor: 'rgba(255, 255, 255, 0.1)',
      defaultColor: '#E8F5E9',
      defaultHoverBg: 'rgba(255, 255, 255, 0.05)',
      defaultHoverBorderColor: 'rgba(255, 255, 255, 0.2)',
      defaultHoverColor: '#E8F5E9',
      primaryColor: '#FFFFFF',
      primaryShadow: 'none',
      defaultShadow: 'none',
      dangerShadow: 'none',
    },
    Input: {
      colorBgContainer: '#1F3A1F',
      colorBorder: 'rgba(255, 255, 255, 0.1)',
      hoverBorderColor: 'rgba(255, 255, 255, 0.2)',
      activeBorderColor: '#4CAF50',
      activeShadow: '0 0 0 2px rgba(76, 175, 80, 0.2)',
      paddingBlock: designTokens.spacing[2],
      paddingInline: designTokens.spacing[3],
      borderRadius: designTokens.borderRadius.md,
    },
    Select: {
      colorBgContainer: '#1F3A1F',
      colorBgElevated: '#1F3A1F',
      colorBorder: 'rgba(255, 255, 255, 0.1)',
      optionSelectedBg: 'rgba(76, 175, 80, 0.15)',
      optionActiveBg: 'rgba(255, 255, 255, 0.05)',
      borderRadius: designTokens.borderRadius.md,
    },
    Modal: {
      contentBg: '#1A2E1A',
      headerBg: '#1A2E1A',
      footerBg: '#1A2E1A',
      titleColor: '#E8F5E9',
      borderRadiusLG: designTokens.borderRadius.xl,
    },
    Drawer: {
      colorBgElevated: '#1A2E1A',
    },
    Tag: {
      borderRadiusSM: designTokens.borderRadius.sm,
      defaultBg: 'rgba(255, 255, 255, 0.05)',
      defaultColor: '#A5C8A7',
    },
    Badge: {
      colorBgContainer: '#4CAF50',
    },
    Tabs: {
      itemColor: '#A5C8A7',
      itemSelectedColor: '#4CAF50',
      itemHoverColor: '#E8F5E9',
      inkBarColor: '#4CAF50',
      cardBg: '#1A2E1A',
    },
    Tooltip: {
      colorBgSpotlight: '#1F3A1F',
      colorTextLightSolid: '#E8F5E9',
    },
    Popover: {
      colorBgElevated: '#1F3A1F',
    },
    Dropdown: {
      colorBgElevated: '#1F3A1F',
      controlItemBgHover: 'rgba(255, 255, 255, 0.05)',
      controlItemBgActive: 'rgba(76, 175, 80, 0.15)',
    },
    Form: {
      labelColor: '#A5C8A7',
      verticalLabelPadding: `0 0 ${designTokens.spacing[2]}px`,
    },
    Pagination: {
      itemActiveBg: '#4CAF50',
      itemBg: 'transparent',
      itemInputBg: '#1F3A1F',
    },
    Descriptions: {
      labelBg: '#142814',
      contentColor: '#E8F5E9',
      titleColor: '#E8F5E9',
    },
    Alert: {
      colorInfoBg: 'rgba(66, 165, 245, 0.15)',
      colorInfoBorder: 'transparent',
      colorSuccessBg: 'rgba(102, 187, 106, 0.15)',
      colorSuccessBorder: 'transparent',
      colorWarningBg: 'rgba(255, 183, 77, 0.15)',
      colorWarningBorder: 'transparent',
      colorErrorBg: 'rgba(239, 83, 80, 0.15)',
      colorErrorBorder: 'transparent',
    },
    Message: {
      contentBg: '#1F3A1F',
    },
    Notification: {
      colorBgElevated: '#1F3A1F',
    },
    Progress: {
      defaultColor: '#4CAF50',
      remainingColor: 'rgba(255, 255, 255, 0.06)',
    },
    Spin: {
      colorPrimary: '#4CAF50',
    },
    Skeleton: {
      gradientFromColor: '#142814',
      gradientToColor: '#1F3A1F',
    },
    Empty: {
      colorTextDescription: '#7DA37F',
    },
    Avatar: {
      colorBgBase: '#1F3A1F',
    },
    Statistic: {
      titleFontSize: designTokens.typography.fontSize.small,
      contentFontSize: designTokens.typography.fontSize.h2,
    },
    Divider: {
      colorSplit: 'rgba(255, 255, 255, 0.06)',
    },
    Steps: {
      colorPrimary: '#4CAF50',
    },
    Timeline: {
      dotBg: '#1A2E1A',
    },
    Upload: {
      colorBgContainer: '#1F3A1F',
      colorBorder: 'rgba(255, 255, 255, 0.1)',
    },
    DatePicker: {
      colorBgContainer: '#1F3A1F',
      colorBgElevated: '#1F3A1F',
    },
    Checkbox: {
      colorBgContainer: 'transparent',
      colorBorder: 'rgba(255, 255, 255, 0.1)',
    },
    Radio: {
      colorBgContainer: 'transparent',
      colorBorder: 'rgba(255, 255, 255, 0.1)',
    },
    Switch: {
      colorPrimary: '#4CAF50',
      colorPrimaryHover: '#66BB6A',
    },
    Collapse: {
      headerBg: '#142814',
      contentBg: '#1A2E1A',
    },
    Segmented: {
      itemActiveBg: '#1F3A1F',
      itemSelectedBg: '#1F3A1F',
      trackBg: '#142814',
    },
  },
};

// ============================================
// THEME REGISTRY
// ============================================

export type ThemeKey = 'darkModern' | 'lightPro' | 'oceanBlue' | 'greenNature';

export interface ThemeOption {
  label: string;
  theme: ThemeConfig;
  isDark: boolean;
  previewColor: string;
}

export const themes: Record<ThemeKey, ThemeOption> = {
  darkModern: { label: 'Dark Modern', theme: darkTheme, isDark: true, previewColor: '#E85A4F' },
  lightPro: { label: 'Light Professional', theme: lightProTheme, isDark: false, previewColor: '#1677FF' },
  oceanBlue: { label: 'Ocean Blue', theme: oceanBlueTheme, isDark: true, previewColor: '#5090D3' },
  greenNature: { label: 'Green Nature', theme: greenNatureTheme, isDark: true, previewColor: '#4CAF50' },
};

// Export for use in components
export default darkTheme;
