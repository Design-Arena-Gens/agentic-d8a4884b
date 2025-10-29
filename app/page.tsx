'use client'

import { useState, useEffect } from 'react'
import styles from './page.module.css'

interface WaterLog {
  time: string
  amount: number
}

export default function Home() {
  const [waterAmount, setWaterAmount] = useState(250)
  const [totalWater, setTotalWater] = useState(0)
  const [dailyGoal, setDailyGoal] = useState(2000)
  const [logs, setLogs] = useState<WaterLog[]>([])
  const [showSettings, setShowSettings] = useState(false)
  const [reminderInterval, setReminderInterval] = useState(60)
  const [notificationsEnabled, setNotificationsEnabled] = useState(false)

  useEffect(() => {
    const savedTotal = localStorage.getItem('totalWater')
    const savedGoal = localStorage.getItem('dailyGoal')
    const savedLogs = localStorage.getItem('waterLogs')
    const savedInterval = localStorage.getItem('reminderInterval')
    const lastDate = localStorage.getItem('lastDate')

    const today = new Date().toDateString()

    if (lastDate !== today) {
      localStorage.setItem('lastDate', today)
      localStorage.setItem('totalWater', '0')
      localStorage.setItem('waterLogs', '[]')
      setTotalWater(0)
      setLogs([])
    } else {
      if (savedTotal) setTotalWater(parseInt(savedTotal))
      if (savedLogs) setLogs(JSON.parse(savedLogs))
    }

    if (savedGoal) setDailyGoal(parseInt(savedGoal))
    if (savedInterval) setReminderInterval(parseInt(savedInterval))

    if ('Notification' in window && Notification.permission === 'granted') {
      setNotificationsEnabled(true)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('totalWater', totalWater.toString())
    localStorage.setItem('dailyGoal', dailyGoal.toString())
    localStorage.setItem('waterLogs', JSON.stringify(logs))
    localStorage.setItem('reminderInterval', reminderInterval.toString())
  }, [totalWater, dailyGoal, logs, reminderInterval])

  useEffect(() => {
    if (!notificationsEnabled) return

    const interval = setInterval(() => {
      if (totalWater < dailyGoal) {
        new Notification('💧 Waktunya Minum Air!', {
          body: `Anda sudah minum ${totalWater}ml hari ini. Target: ${dailyGoal}ml`,
          icon: '/icon-192.png',
          badge: '/icon-192.png'
        })
      }
    }, reminderInterval * 60 * 1000)

    return () => clearInterval(interval)
  }, [notificationsEnabled, totalWater, dailyGoal, reminderInterval])

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        setNotificationsEnabled(true)
        new Notification('🎉 Notifikasi Aktif!', {
          body: 'Anda akan menerima pengingat untuk minum air',
          icon: '/icon-192.png'
        })
      }
    }
  }

  const addWater = () => {
    const now = new Date()
    const timeString = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })

    setTotalWater(prev => prev + waterAmount)
    setLogs(prev => [{ time: timeString, amount: waterAmount }, ...prev])
  }

  const removeLog = (index: number) => {
    const log = logs[index]
    setTotalWater(prev => prev - log.amount)
    setLogs(prev => prev.filter((_, i) => i !== index))
  }

  const percentage = Math.min((totalWater / dailyGoal) * 100, 100)

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>💧 Pengingat Minum Air</h1>
          <button
            className={styles.settingsBtn}
            onClick={() => setShowSettings(!showSettings)}
          >
            ⚙️
          </button>
        </header>

        {showSettings && (
          <div className={`${styles.settings} fade-in`}>
            <h3>Pengaturan</h3>
            <div className={styles.settingItem}>
              <label>Target Harian (ml)</label>
              <input
                type="number"
                value={dailyGoal}
                onChange={(e) => setDailyGoal(parseInt(e.target.value) || 2000)}
                step="100"
              />
            </div>
            <div className={styles.settingItem}>
              <label>Interval Pengingat (menit)</label>
              <input
                type="number"
                value={reminderInterval}
                onChange={(e) => setReminderInterval(parseInt(e.target.value) || 60)}
                step="15"
              />
            </div>
            <button
              className={styles.notifBtn}
              onClick={requestNotificationPermission}
              disabled={notificationsEnabled}
            >
              {notificationsEnabled ? '✅ Notifikasi Aktif' : '🔔 Aktifkan Notifikasi'}
            </button>
          </div>
        )}

        <div className={styles.progressSection}>
          <div className={styles.waterGlass}>
            <div
              className={styles.waterFill}
              style={{ height: `${percentage}%` }}
            >
              <div className={styles.wave}></div>
            </div>
            <div className={styles.glassContent}>
              <div className={styles.amount}>{totalWater}ml</div>
              <div className={styles.goal}>/ {dailyGoal}ml</div>
            </div>
          </div>
          <div className={styles.percentage}>{Math.round(percentage)}%</div>
        </div>

        <div className={styles.controls}>
          <div className={styles.amountSelector}>
            <button
              className={waterAmount === 150 ? styles.active : ''}
              onClick={() => setWaterAmount(150)}
            >
              150ml
            </button>
            <button
              className={waterAmount === 250 ? styles.active : ''}
              onClick={() => setWaterAmount(250)}
            >
              250ml
            </button>
            <button
              className={waterAmount === 500 ? styles.active : ''}
              onClick={() => setWaterAmount(500)}
            >
              500ml
            </button>
          </div>

          <button className={styles.addButton} onClick={addWater}>
            + Tambah {waterAmount}ml
          </button>
        </div>

        {logs.length > 0 && (
          <div className={styles.logsSection}>
            <h3>Riwayat Hari Ini</h3>
            <div className={styles.logs}>
              {logs.map((log, index) => (
                <div key={index} className={`${styles.logItem} fade-in`}>
                  <span className={styles.logTime}>🕐 {log.time}</span>
                  <span className={styles.logAmount}>{log.amount}ml</span>
                  <button
                    className={styles.deleteBtn}
                    onClick={() => removeLog(index)}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {totalWater >= dailyGoal && (
          <div className={`${styles.celebration} fade-in`}>
            🎉 Selamat! Target harian tercapai! 🎉
          </div>
        )}
      </div>
    </main>
  )
}
