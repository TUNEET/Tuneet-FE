import { http } from 'msw'
import { db, nextId, now } from '../db'
import type { DemoPlaylistItem, DemoRoom, DemoRoomPost, DemoUser } from '../db'
import {
  api,
  DemoApiError,
  fail,
  findUser,
  getMe,
  getSimilarity,
  newestFirst,
  nicknameOf,
  ok,
  paginateByCursor,
  readJson,
  requireMusic,
  toMusic,
} from '../utils'

const ROOM_HOME_POST_COUNT = 5

const membersOf = (roomId: number) =>
  db.roomMembers
    .filter((member) => member.roomId === roomId)
    .sort((a, b) => (a.role === 'OWNER' ? -1 : b.role === 'OWNER' ? 1 : 0))

const membershipOf = (roomId: number, userId: number) =>
  db.roomMembers.find((member) => member.roomId === roomId && member.userId === userId)

function requireRoom(roomId: number, me: DemoUser) {
  const room = db.rooms.find(({ id }) => id === roomId)
  if (!room) throw new DemoApiError(404, 'R4001', '삭제되었거나 없는 방이에요')
  const membership = membershipOf(room.id, me.id)
  if (!membership) throw new DemoApiError(403, 'R4004', '방에 참여한 멤버만 볼 수 있어요')
  return { room, membership }
}

const toSummary = (room: DemoRoom) => ({
  roomId: room.id,
  roomPicture: room.picture,
  roomTitle: room.title,
  roomDescription: room.description,
})

const toRoomUser = (roomId: number, userId: number) => {
  const user = findUser(userId)
  return {
    userId,
    profilePicture: user?.profilePicture ?? null,
    nickname: user?.nickname ?? '알 수 없음',
    role: membershipOf(roomId, userId)?.role ?? 'MEMBER',
  }
}

const toPost = (post: DemoRoomPost, me: DemoUser) => ({
  roomPostId: post.id,
  nickname: nicknameOf(post.userId),
  profilePicture: findUser(post.userId)?.profilePicture ?? null,
  music: toMusic(post.musicId, me.id),
  content: post.content,
  createdAt: post.createdAt,
  isMine: post.userId === me.id,
})

const postsOf = (roomId: number) =>
  db.roomPosts.filter((post) => post.roomId === roomId).sort(newestFirst)

const playlistOf = (roomId: number) =>
  db.playlists.filter((item) => item.roomId === roomId).sort((a, b) => a.position - b.position)

const toPlaylistItem = (item: DemoPlaylistItem, me: DemoUser, isOwner: boolean) => ({
  roomPlaylistId: item.id,
  position: item.position,
  music: toMusic(item.musicId, me.id),
  isMine: item.userId === me.id,
  deletable: isOwner || item.userId === me.id,
})

const toPlaylist = (roomId: number, me: DemoUser) => {
  const isOwner = membershipOf(roomId, me.id)?.role === 'OWNER'
  return playlistOf(roomId).map((item) => toPlaylistItem(item, me, isOwner))
}

const createInviteCode = () => Math.random().toString(36).slice(2, 10).toUpperCase()

function removeRoom(roomId: number) {
  db.rooms = db.rooms.filter(({ id }) => id !== roomId)
  db.roomMembers = db.roomMembers.filter((member) => member.roomId !== roomId)
  db.roomPosts = db.roomPosts.filter((post) => post.roomId !== roomId)
  db.playlists = db.playlists.filter((item) => item.roomId !== roomId)
}

export const roomHandlers = [
  http.get(api('/rooms'), ({ request }) => {
    const me = getMe(request)
    const rooms = db.roomMembers
      .filter((member) => member.userId === me.id)
      .sort((a, b) => b.joinedAt.localeCompare(a.joinedAt))
      .flatMap(({ roomId }) => db.rooms.filter(({ id }) => id === roomId))
    return ok({ rooms: rooms.map(toSummary) })
  }),

  http.post(api('/rooms'), async ({ request }) => {
    const me = getMe(request)
    const body = await readJson<{
      roomTitle: string
      roomDescription: string | null
      roomPicture: string | null
      password: string | null
    }>(request)
    const room: DemoRoom = {
      id: nextId(),
      title: body.roomTitle,
      description: body.roomDescription,
      picture: body.roomPicture,
      password: body.password || null,
      inviteCode: createInviteCode(),
      createdAt: now(),
    }
    db.rooms.push(room)
    db.roomMembers.push({ roomId: room.id, userId: me.id, role: 'OWNER', joinedAt: room.createdAt })
    return ok(
      { ...toSummary(room), inviteCode: room.inviteCode, hasPassword: !!room.password },
      201,
    )
  }),

  http.post(api('/rooms/entry'), async ({ request }) => {
    const me = getMe(request)
    const { inviteCode, password } = await readJson<{
      inviteCode: string
      password: string | null
    }>(request)
    const room = db.rooms.find(
      (item) => item.inviteCode.toUpperCase() === (inviteCode ?? '').trim().toUpperCase(),
    )
    if (!room) return fail(404, 'R4001', '초대 코드에 맞는 방을 찾을 수 없어요')
    if (membershipOf(room.id, me.id)) return ok({ roomId: room.id, alreadyJoined: true })
    if (room.password && !password) return fail(400, 'R4002', '비밀번호를 입력해 주세요')
    if (room.password && room.password !== password) {
      return fail(400, 'R4003', '비밀번호가 일치하지 않아요')
    }
    db.roomMembers.push({ roomId: room.id, userId: me.id, role: 'MEMBER', joinedAt: now() })
    return ok({ roomId: room.id, alreadyJoined: false })
  }),

  http.get(api('/rooms/:roomId'), ({ request, params }) => {
    const me = getMe(request)
    const { room, membership } = requireRoom(Number(params.roomId), me)
    const members = membersOf(room.id)
    return ok({
      ...toSummary(room),
      inviteCode: room.inviteCode,
      hasPassword: !!room.password,
      myRole: membership.role,
      memberCount: members.length,
      roomUsers: members.map(({ userId }) => toRoomUser(room.id, userId)),
      roomPosts: postsOf(room.id)
        .slice(0, ROOM_HOME_POST_COUNT)
        .map((post) => toPost(post, me)),
      roomPlaylists: toPlaylist(room.id, me),
    })
  }),

  http.delete(api('/rooms/:roomId'), ({ request, params }) => {
    const me = getMe(request)
    const { room, membership } = requireRoom(Number(params.roomId), me)
    if (membership.role !== 'OWNER') return fail(403, 'R4005', '방장만 방을 삭제할 수 있어요')
    removeRoom(room.id)
    return ok(null)
  }),

  http.get(api('/rooms/:roomId/users'), ({ request, params }) => {
    const me = getMe(request)
    const { room } = requireRoom(Number(params.roomId), me)
    return ok({
      roomId: room.id,
      roomTitle: room.title,
      roomDescription: room.description,
      roomUsers: membersOf(room.id).map(({ userId }) => {
        const user = findUser(userId)
        return {
          ...toRoomUser(room.id, userId),
          music: user?.profileMusicId ? toMusic(user.profileMusicId, me.id) : null,
          matchPercent: user && user.id !== me.id ? getSimilarity(me, user) : null,
        }
      }),
    })
  }),

  http.delete(api('/rooms/:roomId/users/me'), ({ request, params }) => {
    const me = getMe(request)
    const { room, membership } = requireRoom(Number(params.roomId), me)
    if (membership.role === 'OWNER') {
      const next = membersOf(room.id)
        .filter(({ userId }) => userId !== me.id)
        .sort((a, b) => a.joinedAt.localeCompare(b.joinedAt))[0]
      if (!next) {
        removeRoom(room.id)
        return ok(null)
      }
      next.role = 'OWNER'
    }
    db.roomMembers = db.roomMembers.filter(
      (member) => !(member.roomId === room.id && member.userId === me.id),
    )
    return ok(null)
  }),

  http.get(api('/rooms/:roomId/posts'), ({ request, params }) => {
    const me = getMe(request)
    const { room } = requireRoom(Number(params.roomId), me)
    const { items, hasNext } = paginateByCursor(
      postsOf(room.id),
      ({ id }) => id,
      new URL(request.url),
    )
    return ok({ roomPosts: items.map((post) => toPost(post, me)), hasNext })
  }),

  http.post(api('/rooms/:roomId/posts'), async ({ request, params }) => {
    const me = getMe(request)
    const { room } = requireRoom(Number(params.roomId), me)
    const { musicId, content } = await readJson<{ musicId: string; content: string }>(request)
    const post: DemoRoomPost = {
      id: nextId(),
      roomId: room.id,
      userId: me.id,
      musicId: requireMusic(musicId).id,
      content: content ?? '',
      createdAt: now(),
    }
    db.roomPosts.push(post)
    return ok(toPost(post, me), 201)
  }),

  http.delete(api('/rooms/:roomId/posts/:postId'), ({ request, params }) => {
    const me = getMe(request)
    const { room, membership } = requireRoom(Number(params.roomId), me)
    const post = db.roomPosts.find(
      ({ id, roomId }) => id === Number(params.postId) && roomId === room.id,
    )
    if (!post) return fail(404, 'R4006', '삭제되었거나 없는 게시글이에요')
    if (post.userId !== me.id && membership.role !== 'OWNER') {
      return fail(403, 'R4007', '내가 쓴 게시글만 삭제할 수 있어요')
    }
    db.roomPosts = db.roomPosts.filter(({ id }) => id !== post.id)
    return ok(null)
  }),

  http.put(api('/rooms/:roomId/playlists/order'), async ({ request, params }) => {
    const me = getMe(request)
    const { room } = requireRoom(Number(params.roomId), me)
    const { playListIdList = [] } = await readJson<{ playListIdList: number[] }>(request)
    playListIdList.forEach((playlistId, position) => {
      const item = db.playlists.find(({ id, roomId }) => id === playlistId && roomId === room.id)
      if (item) item.position = position
    })
    return ok({ playlists: toPlaylist(room.id, me) })
  }),

  http.get(api('/rooms/:roomId/playlists'), ({ request, params }) => {
    const me = getMe(request)
    const { room } = requireRoom(Number(params.roomId), me)
    return ok({ playlists: toPlaylist(room.id, me) })
  }),

  http.post(api('/rooms/:roomId/playlists'), async ({ request, params }) => {
    const me = getMe(request)
    const { room, membership } = requireRoom(Number(params.roomId), me)
    const { musicId } = await readJson<{ musicId: string }>(request)
    const id = requireMusic(musicId).id
    if (playlistOf(room.id).some((item) => item.musicId === id)) {
      return fail(409, 'R4008', '이미 플레이리스트에 있는 노래예요')
    }
    const item: DemoPlaylistItem = {
      id: nextId(),
      roomId: room.id,
      userId: me.id,
      musicId: id,
      position: playlistOf(room.id).length,
    }
    db.playlists.push(item)
    return ok(toPlaylistItem(item, me, membership.role === 'OWNER'), 201)
  }),

  http.delete(api('/rooms/:roomId/playlists'), ({ request, params }) => {
    const me = getMe(request)
    const { room, membership } = requireRoom(Number(params.roomId), me)
    if (membership.role !== 'OWNER')
      return fail(403, 'R4005', '방장만 플레이리스트를 비울 수 있어요')
    db.playlists = db.playlists.filter((item) => item.roomId !== room.id)
    return ok(null)
  }),

  http.delete(api('/rooms/:roomId/playlists/:playlistId'), ({ request, params }) => {
    const me = getMe(request)
    const { room, membership } = requireRoom(Number(params.roomId), me)
    const item = db.playlists.find(
      ({ id, roomId }) => id === Number(params.playlistId) && roomId === room.id,
    )
    if (!item) return fail(404, 'R4009', '플레이리스트에 없는 노래예요')
    if (item.userId !== me.id && membership.role !== 'OWNER') {
      return fail(403, 'R4010', '내가 담은 노래만 삭제할 수 있어요')
    }
    db.playlists = db.playlists.filter(({ id }) => id !== item.id)
    playlistOf(room.id).forEach((rest, position) => {
      rest.position = position
    })
    return ok(null)
  }),
]
