type Props = {
  currentRoom: number
  highestRoom: number
  onNavigate: (room: number) => void
}

export default function GlobalChrome({ currentRoom, highestRoom, onNavigate }: Props) {
  return (
    <nav className="room-nav" aria-label="Journey rooms">
      {[0, 1, 2, 3, 4].map((room) => {
        const unlocked = room <= highestRoom
        return (
          <button
            key={room}
            type="button"
            className={`room-dot ${room === currentRoom ? 'active' : ''} ${unlocked ? 'unlocked' : 'locked'}`}
            onClick={() => unlocked && onNavigate(room)}
            disabled={!unlocked}
            aria-label={unlocked ? `Go to room ${room}` : `Room ${room} locked`}
            aria-current={room === currentRoom ? 'step' : undefined}
          >
            <span />
          </button>
        )
      })}
    </nav>
  )
}
