import { getLinksOptions } from 'tona-options'
import {
  admin,
  cnblogHome,
  draftBox,
  index,
  newPost,
  rss,
  send,
} from '../../constants/links'
import { isOwner } from '../../utils/cnblog'
import './index.scss'

const sidebarCollapsedKey = 'geek-left-sidebar-collapsed'

function buildLeftSidebarContainer() {
  const el = $("<div id='left-side'></div>")
  $('#home').append(el)
}

function buildSidebarToggle() {
  const home = $('#home')
  const button = $(`
    <button
      class="left-sidebar-toggle"
      type="button"
      aria-controls="left-side"
      aria-label="收缩左侧边栏"
      title="收缩左侧边栏"
    >
      <i class="fas fa-chevron-left" aria-hidden="true"></i>
    </button>
  `)

  const setCollapsed = (collapsed) => {
    home.toggleClass('left-sidebar-collapsed', collapsed)
    button
      .attr('aria-expanded', String(!collapsed))
      .attr('aria-label', collapsed ? '展开左侧边栏' : '收缩左侧边栏')
      .attr('title', collapsed ? '展开左侧边栏' : '收缩左侧边栏')
    button
      .find('i')
      .toggleClass('fa-chevron-right', collapsed)
      .toggleClass('fa-chevron-left', !collapsed)
  }

  let collapsed = false
  try {
    collapsed = localStorage.getItem(sidebarCollapsedKey) === 'true'
  } catch {
    // Ignore storage failures and use the expanded state.
  }

  setCollapsed(collapsed)
  button.on('click', () => {
    collapsed = !home.hasClass('left-sidebar-collapsed')
    setCollapsed(collapsed)

    try {
      localStorage.setItem(sidebarCollapsedKey, String(collapsed))
    } catch {
      // The toggle still works when storage is unavailable.
    }
  })
  home.append(button)
}

function buildLogo() {
  const el = $("<div class='logo'></div>")
  $('#left-side').append(el)
}

function buildCustomLinks() {
  /**
   * 兼容旧的配置 Array<Link>
   * 当前推荐的配置类型为
   *    {
   *      enable: boolean;
   *      value: Array<Link>;
   *    }
   */
  function isOldConfig(userConfig) {
    for (const [key] of Object.entries(userConfig)) {
      if (!Number.isNaN(Number.parseInt(key, 10))) {
        return true
      }
    }
    return false
  }

  let links
  const userConfig = getLinksOptions()
  if (isOldConfig(userConfig)) {
    links = []
    for (const [key, value] of Object.entries(userConfig)) {
      if (!Number.isNaN(Number.parseInt(key, 10))) {
        links.push(value)
      }
    }
  } else {
    const { enable, value } = userConfig
    links = value
    if (!enable) {
      return
    }
  }
  const el = $('<div class="links left-side-wrapper"><ul></ul></div>')
  for (const { name, link } of links) {
    el.find('ul').append(
      `<li><a href="${link}" target="_blank">${name}</a></li>`,
    )
  }
  $('#left-side').append(el)
}

function removeHeaderToLeftSidebar() {
  const navList = [
    {
      icon: 'fa-blog',
      title: '博客园',
      url: cnblogHome,
      allowVisit: true,
    },
    {
      icon: 'fa-home',
      title: '首页',
      url: index,
      allowVisit: true,
    },
    {
      icon: 'fa-pen-square',
      title: '新随笔',
      url: newPost,
      allowVisit: true,
    },
    {
      icon: 'fa-paper-plane',
      title: '草稿箱',
      url: draftBox,
      allowVisit: true,
    },
    {
      icon: 'fa-envelope',
      title: '联系',
      url: send,
      allowVisit: true,
    },
    {
      icon: 'fa-rss',
      title: '订阅',
      url: rss,
      allowVisit: true,
    },
    {
      icon: 'fa-cog',
      title: '管理',
      url: admin,
      allowVisit: false,
    },
  ]

  const el = $('<div id="cnblog-nav" class="left-side-wrapper"><ul></ul></div>')

  for (const { icon, title, url, allowVisit } of navList) {
    const target = title === '首页' ? '_self' : '_blank'
    const item = $(`<a href="${url}" target="${target}">
            <li>
                <span class="fas fa-fw ${icon}"></span>
                <span class="nav-item-text">${title}</span>
            </li>
        </a>`)

    if (!isOwner && !allowVisit) {
      continue
    }
    if (title === '订阅') {
      item.removeAttr('target').attr({
        'data-rss': url,
        href: 'javascript:void(0)',
        onclick: '$("#blog_nav_rss").trigger("click");',
      })
    }

    el.find('ul').append(item)
  }

  $('#left-side .logo').after(el)
}

export function install() {
  buildLeftSidebarContainer()
  buildSidebarToggle()
  buildLogo()
  buildCustomLinks()
  removeHeaderToLeftSidebar()
}
