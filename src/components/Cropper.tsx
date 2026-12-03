// 사진 자르기: 3:4 틀 안에서 사진을 끌어 위치를 잡고, 확대해서 얼굴이 틀 밖으로 나가게 한다.
// 틀 안에 보이는 부분만 잘라서 올린다 (얼굴이 찍힌 원본은 서버로 가지 않는다).
import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import type { PointerEvent, Ref } from 'react'

export interface CropperHandle {
  /** 틀 안에 보이는 부분을 JPEG 파일로 만든다. */
  toBlob: () => Promise<Blob>
}

interface Props {
  file: File
  ref?: Ref<CropperHandle>
}

/** 잘라 낸 사진의 최대 가로 길이. 3:4 틀이라 가로 810 이면 세로가 1080 이 된다 (서버도 긴 변을 1080 으로 줄인다) */
const MAX_OUTPUT_WIDTH = 810
const MAX_ZOOM = 3

interface Size {
  w: number
  h: number
}

export default function Cropper({ file, ref }: Props) {
  const boxRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const drag = useRef<{ startX: number; startY: number; originX: number; originY: number } | null>(null)

  // 고른 파일을 화면에 보여 줄 임시 주소를 만들어 <img> 에 넣고, 화면을 떠날 때 지운다.
  // 주소를 만드는 일과 지우는 일을 같은 effect 안에 둬야 한다.
  // (개발 모드는 effect 를 한 번 더 실행해 보는데, 따로 두면 아직 쓰고 있는 주소가 지워져 사진이 안 나온다)
  useEffect(() => {
    const url = URL.createObjectURL(file)
    if (imgRef.current) imgRef.current.src = url
    return () => URL.revokeObjectURL(url)
  }, [file])

  const [natural, setNatural] = useState<Size | null>(null)
  const [box, setBox] = useState<Size>({ w: 0, h: 0 })
  const [zoom, setZoom] = useState(1)
  // 틀의 왼쪽 위를 기준으로 사진이 얼마나 밀려 있는지 (항상 0 이하)
  const [pos, setPos] = useState({ x: 0, y: 0 })

  /** 사진을 틀의 가운데에, 틀을 빈틈없이 덮는 크기로 놓는다. */
  const center = (image: Size, frame: Size) => {
    if (frame.w === 0) return
    const s = Math.max(frame.w / image.w, frame.h / image.h)
    setZoom(1)
    setPos({ x: (frame.w - image.w * s) / 2, y: (frame.h - image.h * s) / 2 })
  }

  // 틀의 실제 크기를 잰다 (화면 너비에 따라 달라진다). 크기가 바뀌면 사진을 다시 가운데에 놓는다.
  const naturalRef = useRef<Size | null>(null)
  useEffect(() => {
    const element = boxRef.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      const frame = { w: element.clientWidth, h: element.clientHeight }
      setBox(frame)
      if (naturalRef.current) center(naturalRef.current, frame)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // 사진이 틀을 빈틈없이 덮는 최소 배율에 확대 배율을 곱한다.
  const baseScale = natural && box.w > 0 ? Math.max(box.w / natural.w, box.h / natural.h) : 1
  const scale = baseScale * zoom

  /** 사진이 틀 밖으로 밀려나 빈 곳이 보이지 않게 위치를 제한한다. */
  const clamp = (x: number, y: number, withScale: number) => {
    if (!natural) return { x: 0, y: 0 }
    const minX = box.w - natural.w * withScale
    const minY = box.h - natural.h * withScale
    return { x: Math.min(0, Math.max(minX, x)), y: Math.min(0, Math.max(minY, y)) }
  }

  const changeZoom = (nextZoom: number) => {
    const nextScale = baseScale * nextZoom
    // 틀의 가운데에 보이던 지점이 확대 후에도 가운데에 오도록 위치를 맞춘다.
    const centerX = (box.w / 2 - pos.x) / scale
    const centerY = (box.h / 2 - pos.y) / scale
    setZoom(nextZoom)
    setPos(clamp(box.w / 2 - centerX * nextScale, box.h / 2 - centerY * nextScale, nextScale))
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { startX: event.clientX, startY: event.clientY, originX: pos.x, originY: pos.y }
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current
    if (!start) return
    setPos(clamp(start.originX + event.clientX - start.startX, start.originY + event.clientY - start.startY, scale))
  }

  const onPointerUp = () => {
    drag.current = null
  }

  useImperativeHandle(ref, () => ({
    toBlob: () =>
      new Promise<Blob>((resolve, reject) => {
        const img = imgRef.current
        if (!img || !natural || box.w === 0) {
          reject(new Error('사진이 아직 준비되지 않았어요.'))
          return
        }
        // 틀에 보이는 영역을 원본 사진의 좌표로 바꾼다.
        const sourceX = -pos.x / scale
        const sourceY = -pos.y / scale
        const sourceW = box.w / scale
        const sourceH = box.h / scale

        const outputW = Math.round(Math.min(MAX_OUTPUT_WIDTH, sourceW))
        const outputH = Math.round((outputW * box.h) / box.w)
        const canvas = document.createElement('canvas')
        canvas.width = outputW
        canvas.height = outputH
        const context = canvas.getContext('2d')
        if (!context) {
          reject(new Error('사진을 자르지 못했어요.'))
          return
        }
        context.drawImage(img, sourceX, sourceY, sourceW, sourceH, 0, 0, outputW, outputH)
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error('사진을 자르지 못했어요.'))),
          'image/jpeg',
          0.92,
        )
      }),
  }))

  return (
    <>
      <div
        ref={boxRef}
        className="cropper"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <img
          ref={imgRef}
          alt="올릴 사진 미리 보기"
          draggable={false}
          onLoad={(event) => {
            const image = { w: event.currentTarget.naturalWidth, h: event.currentTarget.naturalHeight }
            naturalRef.current = image
            setNatural(image)
            center(image, box)
          }}
          style={{
            width: natural?.w,
            height: natural?.h,
            transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`,
            visibility: natural ? 'visible' : 'hidden',
          }}
        />
      </div>
      <label className="zoom">
        확대
        <input
          type="range"
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={zoom}
          onChange={(event) => changeZoom(Number(event.target.value))}
        />
      </label>
      <div className="small muted">사진을 끌어서 위치를 맞추세요. 얼굴은 틀 밖으로 나가게 해 주세요.</div>
    </>
  )
}
