import { OUTFITS } from '../data/continents'
import type { SaveData } from '../data/types'

interface Props {
  save: SaveData
  onBack: () => void
  onBuy: (outfitId: string) => void
  onEquip: (outfitId: string) => void
}

export function Shop({ save, onBack, onBuy, onEquip }: Props) {
  return (
    <div>
      <div className="topbar">
        <div>
          <button className="btn btn-ghost" type="button" onClick={onBack}>
            ← 回首页
          </button>
          <h1 className="brand" style={{ marginTop: 10 }}>
            换装背包
          </h1>
          <p className="sub">用宝石兑换装扮，地图上立刻看得见</p>
        </div>
        <div className="chip">💎 {save.gems}</div>
      </div>

      <div className="shop-grid">
        {OUTFITS.map((o) => {
          const owned = save.unlockedOutfits.includes(o.id)
          const equipped = save.equippedOutfit === o.id
          return (
            <div
              key={o.id}
              className={`shop-item ${owned ? 'owned' : ''} ${equipped ? 'equipped' : ''}`}
            >
              <div className="emoji">{o.emoji}</div>
              <h3 style={{ margin: '8px 0 4px' }}>{o.name}</h3>
              <p className="muted" style={{ margin: 0 }}>
                {o.desc}
              </p>
              <p style={{ fontWeight: 800 }}>{o.price === 0 ? '免费' : `💎 ${o.price}`}</p>
              {equipped ? (
                <button className="btn btn-secondary" type="button" disabled>
                  穿戴中
                </button>
              ) : owned ? (
                <button className="btn btn-primary" type="button" onClick={() => onEquip(o.id)}>
                  穿上
                </button>
              ) : (
                <button
                  className="btn btn-good"
                  type="button"
                  disabled={save.gems < o.price}
                  onClick={() => onBuy(o.id)}
                >
                  兑换
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
