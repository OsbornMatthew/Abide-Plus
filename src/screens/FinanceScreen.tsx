import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { useBackNavigation } from '../context/BackNavigationContext';
import { Header } from '../components/common/Header';
import { GlassBackdrop } from '../components/common/GlassBackdrop';
import { GlassCard } from '../components/common/GlassCard';
import { AddTransactionModal } from '../components/modals/AddTransactionModal';
import { Transaction, TransactionType } from '../types/finance';
import {
  Trash2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Plus,
  ArrowDown,
  ArrowUp,
  Heart,
  Coins,
  X,
} from 'lucide-react-native';
import { spacing, borderRadius } from '../theme/spacing';
import { formatDateDDMMYYYY, parseDateToISO, getTodayDDMMYYYY } from '../utils/dateUtils';

export const FinanceScreen: React.FC = React.memo(() => {
  const isFocused = useIsFocused();
  const { registerBackHandler } = useBackNavigation();
  const { theme, settings, transactions, deleteTransaction } = useApp();
  const isTamil = settings.displayLanguage === 'ta';
  const currencySym = settings.currency.symbol;

  const [currentViewDate, setCurrentViewDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const [activeFilter, setActiveFilter] = useState<'all' | 'income' | 'expense' | 'giving' | 'savings'>('all');
  const filterHistoryRef = useRef<Array<'all' | 'income' | 'expense' | 'giving' | 'savings'>>(['all']);
  const [showFabMenu, setShowFabMenu] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalDefaultType, setModalDefaultType] = useState<TransactionType>('expense');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const switchFinanceFilter = useCallback((nextFilter: 'all' | 'income' | 'expense' | 'giving' | 'savings') => {
    setActiveFilter((prev) => {
      if (prev === nextFilter) return prev;
      const hist = filterHistoryRef.current;
      if (hist[hist.length - 1] !== nextFilter) {
        filterHistoryRef.current = [...hist.slice(-9), nextFilter];
      }
      return nextFilter;
    });
  }, []);

  useEffect(() => {
    if (!isFocused) return;
    return registerBackHandler(() => {
      if (showAddModal) {
        setShowAddModal(false);
        setEditingTransaction(null);
        return true;
      }
      if (showFabMenu) {
        setShowFabMenu(false);
        return true;
      }
      if (filterHistoryRef.current.length > 1) {
        const nextHist = filterHistoryRef.current.slice(0, -1);
        const prevFilter = nextHist[nextHist.length - 1] || 'all';
        filterHistoryRef.current = nextHist;
        setActiveFilter(prevFilter);
        return true;
      }
      return false;
    });
  }, [isFocused, registerBackHandler, showAddModal, showFabMenu]);

  const handlePrevMonth = () => {
    setCurrentViewDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentViewDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  };

  const handleResetToCurrentMonth = () => {
    const now = new Date();
    setCurrentViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  const selectedYear = currentViewDate.getFullYear();
  const selectedMonth = currentViewDate.getMonth();
  const selectedYearMonthStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}`;
  const startOfMonthStr = `${selectedYearMonthStr}-01`;

  const monthOnlyFormatted = currentViewDate.toLocaleDateString(isTamil ? 'ta-IN' : 'en-US', {
    month: 'long',
  });

  const prevMonthDate = new Date(selectedYear, selectedMonth - 1, 1);
  const prevMonthNameFormatted = prevMonthDate.toLocaleDateString(isTamil ? 'ta-IN' : 'en-US', {
    month: 'long',
  });

  const isCurrentMonthNow = (() => {
    const now = new Date();
    return now.getFullYear() === selectedYear && now.getMonth() === selectedMonth;
  })();

  const carriedForwardBalance = useMemo(() => {
    let priorIncome = 0;
    let priorExpense = 0;
    let priorGiving = 0;
    let priorSavings = 0;

    transactions.forEach((tx) => {
      if (tx.date) {
        const iso = parseDateToISO(tx.date);
        if (iso < startOfMonthStr) {
          const amt = Number(tx.amount) || 0;
          if (tx.type === 'income') priorIncome += amt;
          else if (tx.type === 'expense') priorExpense += amt;
          else if (tx.type === 'savings') priorSavings += amt;
          else if (tx.type === 'tithe' || tx.type === 'offering' || tx.type === 'benevolence') {
            priorGiving += amt;
          }
        }
      }
    });

    return priorIncome - priorExpense - priorGiving - priorSavings;
  }, [transactions, startOfMonthStr]);

  const monthlyTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (!t.date) return false;
      const iso = parseDateToISO(t.date);
      return iso.startsWith(selectedYearMonthStr);
    });
  }, [transactions, selectedYearMonthStr]);

  const monthlyMetrics = useMemo(() => {
    let income = 0;
    let expense = 0;
    let tithes = 0;
    let offerings = 0;
    let benevolence = 0;
    let savings = 0;

    monthlyTransactions.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') income += amt;
      else if (tx.type === 'expense') expense += amt;
      else if (tx.type === 'tithe') tithes += amt;
      else if (tx.type === 'offering') offerings += amt;
      else if (tx.type === 'benevolence') benevolence += amt;
      else if (tx.type === 'savings') savings += amt;
    });

    const totalGiving = tithes + offerings + benevolence;
    const expectedTithe = Math.round(income * 0.1);
    const monthNetOnly = income - expense - totalGiving - savings;
    const totalAvailableBalance = carriedForwardBalance + monthNetOnly;

    return {
      income,
      expense,
      tithes,
      totalGiving,
      savings,
      expectedTithe,
      monthNetOnly,
      totalAvailableBalance,
    };
  }, [monthlyTransactions, carriedForwardBalance]);

  const filteredTransactions = monthlyTransactions.filter((t) => {
    if (activeFilter === 'expense') return t.type === 'expense';
    if (activeFilter === 'income') return t.type === 'income';
    if (activeFilter === 'savings') return t.type === 'savings';
    if (activeFilter === 'giving') {
      return t.type === 'tithe' || t.type === 'offering' || t.type === 'benevolence';
    }
    return true;
  });

  const openModal = (tType: TransactionType) => {
    setShowFabMenu(false);
    setEditingTransaction(null);
    setModalDefaultType(tType);
    setShowAddModal(true);
  };

  const handleEditTransaction = (tx: Transaction) => {
    setEditingTransaction(tx);
    setShowAddModal(true);
  };

  const isTitheFulfilled =
    monthlyMetrics.expectedTithe > 0 && monthlyMetrics.tithes >= monthlyMetrics.expectedTithe;

  const outflowTotal = monthlyMetrics.expense + monthlyMetrics.totalGiving + monthlyMetrics.savings;
  const outflowRatio =
    monthlyMetrics.income > 0
      ? Math.min(100, Math.round((outflowTotal / monthlyMetrics.income) * 100))
      : 0;

  return (
    <GlassBackdrop>
      <Header
        leftSlot={
          <View style={styles.monthHeaderRow}>
            <TouchableOpacity onPress={handleResetToCurrentMonth} activeOpacity={0.8}>
              <Text style={[styles.editorialMonth, { color: theme.text }]}>{monthOnlyFormatted}</Text>
            </TouchableOpacity>
            <View style={styles.monthArrowsRow}>
              <TouchableOpacity
                onPress={handlePrevMonth}
                style={[styles.monthArrowBtn, { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder }]}
              >
                <ChevronLeft size={13} color={theme.textLight} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleNextMonth}
                style={[styles.monthArrowBtn, { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder }]}
              >
                <ChevronRight size={13} color={theme.textLight} />
              </TouchableOpacity>
            </View>
          </View>
        }
        subtitle={
          !isCurrentMonthNow
            ? `${selectedYear} · ${isTamil ? 'நடப்பு மாதத்திற்கு தலைப்பைத் தட்டவும்' : 'Tap month for today'}`
            : `${selectedYear}`
        }
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* MODERN BRONZE BALANCE HERO GLASS CARD */}
        <GlassCard elevated accentColor={theme.primary} radius={18} style={{ marginBottom: 12 }} contentStyle={{ padding: 14 }}>
          <View style={styles.balanceHeroTop}>
            <View>
              <Text style={[styles.balanceCaption, { color: theme.textMuted }]}>
                {isTamil ? 'நிகர இருப்பு' : 'Net Balance'}
              </Text>
              <Text
                style={[
                  styles.heroBalanceVal,
                  { color: monthlyMetrics.totalAvailableBalance < 0 ? theme.danger : theme.text },
                ]}
              >
                {monthlyMetrics.totalAvailableBalance < 0 ? '-' : ''}
                {currencySym}
                {Math.abs(monthlyMetrics.totalAvailableBalance).toLocaleString()}
              </Text>
            </View>

            <View
              style={[
                styles.titheStatusPill,
                {
                  backgroundColor: isTitheFulfilled ? theme.success + '22' : theme.primary + '22',
                  borderColor: isTitheFulfilled ? theme.success + '55' : theme.primary + '55',
                },
              ]}
            >
              <Text
                style={[
                  styles.titheStatusText,
                  { color: isTitheFulfilled ? theme.success : theme.primary },
                ]}
              >
                {isTitheFulfilled
                  ? isTamil
                    ? '10% தசமபாகம் ✓'
                    : '10% Tithe ✓'
                  : isTamil
                    ? `தசமபாகம் ${currencySym}${monthlyMetrics.expectedTithe.toLocaleString()}`
                    : `Tithe goal ${currencySym}${monthlyMetrics.expectedTithe.toLocaleString()}`}
              </Text>
            </View>
          </View>

          {carriedForwardBalance !== 0 && (
            <Text style={[styles.carryNote, { color: theme.textMuted }]}>
              {isTamil ? `${prevMonthNameFormatted} முன் இருப்பு:` : `Carried forward from ${prevMonthNameFormatted}:`}{' '}
              <Text style={{ color: theme.primary, fontWeight: '700' }}>
                {carriedForwardBalance > 0 ? '+' : '-'}
                {currencySym}
                {Math.abs(carriedForwardBalance).toLocaleString()}
              </Text>
            </Text>
          )}

          {/* Sleek Outflow Ratio Bar */}
          <View style={styles.ratioBarWrap}>
            <View style={[styles.ratioTrack, { backgroundColor: theme.glassInner }]}>
              <View
                style={[
                  styles.ratioFill,
                  { width: `${outflowRatio}%`, backgroundColor: theme.primary },
                ]}
              />
            </View>
            <Text style={[styles.ratioLabel, { color: theme.textMuted }]}>
              {monthlyMetrics.income > 0 ? `${outflowRatio}% allocated` : isTamil ? 'வரவு-செலவு நிலவரம்' : 'Monthly summary'}
            </Text>
          </View>
        </GlassCard>

        {/* FULL-WIDTH STRETCHED 4-CARD SUMMARY (2x2 GRID) */}
        <View style={styles.miniSummaryGrid}>
          <View style={styles.miniSummaryRow}>
            <View style={{ flex: 1 }}>
              <GlassCard radius={14} onPress={() => openModal('income')} contentStyle={styles.miniSummaryCell}>
                <Text style={[styles.miniCellLabel, { color: theme.textMuted }]}>
                  {isTamil ? 'வரவு' : 'Income'}
                </Text>
                <Text style={[styles.miniCellVal, { color: theme.incomeColor }]} numberOfLines={1}>
                  +{currencySym}
                  {monthlyMetrics.income.toLocaleString()}
                </Text>
              </GlassCard>
            </View>

            <View style={{ flex: 1 }}>
              <GlassCard radius={14} onPress={() => openModal('expense')} contentStyle={styles.miniSummaryCell}>
                <Text style={[styles.miniCellLabel, { color: theme.textMuted }]}>
                  {isTamil ? 'செலவு' : 'Expense'}
                </Text>
                <Text style={[styles.miniCellVal, { color: theme.expenseColor }]} numberOfLines={1}>
                  -{currencySym}
                  {monthlyMetrics.expense.toLocaleString()}
                </Text>
              </GlassCard>
            </View>
          </View>

          <View style={styles.miniSummaryRow}>
            <View style={{ flex: 1 }}>
              <GlassCard radius={14} onPress={() => openModal('tithe')} contentStyle={styles.miniSummaryCell}>
                <Text style={[styles.miniCellLabel, { color: theme.textMuted }]}>
                  {isTamil ? 'தசமபாகம்' : 'Tithe'}
                </Text>
                <Text style={[styles.miniCellVal, { color: theme.primary }]} numberOfLines={1}>
                  {currencySym}
                  {monthlyMetrics.totalGiving.toLocaleString()}
                </Text>
              </GlassCard>
            </View>

            <View style={{ flex: 1 }}>
              <GlassCard radius={14} onPress={() => openModal('savings')} contentStyle={styles.miniSummaryCell}>
                <Text style={[styles.miniCellLabel, { color: theme.textMuted }]}>
                  {isTamil ? 'சேமிப்பு' : 'Savings'}
                </Text>
                <Text style={[styles.miniCellVal, { color: theme.text }]} numberOfLines={1}>
                  {currencySym}
                  {monthlyMetrics.savings.toLocaleString()}
                </Text>
              </GlassCard>
            </View>
          </View>
        </View>

        {/* FULL-WIDTH STRETCHED FILTER PILLS */}
        <View style={styles.filterPillsRow}>
          {(
            [
              { key: 'all', en: 'All', ta: 'அனைத்தும்' },
              { key: 'income', en: 'Income', ta: 'வரவு' },
              { key: 'expense', en: 'Expense', ta: 'செலவு' },
              { key: 'giving', en: 'Tithe', ta: 'தசமபாகம்' },
              { key: 'savings', en: 'Savings', ta: 'சேமிப்பு' },
            ] as const
          ).map((pill) => {
            const isSel = activeFilter === pill.key;
            return (
              <TouchableOpacity
                key={pill.key}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: isSel ? theme.pillActiveBg : theme.glassSurface,
                    borderColor: isSel ? theme.pillActiveBg : theme.glassBorder,
                  },
                ]}
                onPress={() => switchFinanceFilter(pill.key)}
                activeOpacity={0.82}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    { color: isSel ? theme.pillActiveText : theme.textLight },
                  ]}
                  numberOfLines={1}
                >
                  {isTamil ? pill.ta : pill.en}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* TRANSACTIONS LIST */}
        {filteredTransactions.length > 0 ? (
          <View style={styles.txList}>
            {filteredTransactions.map((tx) => {
              const isInc = tx.type === 'income';
              const isSav = tx.type === 'savings';
              const isGiv = tx.type === 'tithe' || tx.type === 'offering' || tx.type === 'benevolence';
              const badgeColor = isInc
                ? theme.incomeColor
                : isSav
                  ? theme.accentCyan
                  : isGiv
                    ? theme.primary
                    : theme.expenseColor;

              return (
                <GlassCard
                  key={tx.id}
                  radius={15}
                  onPress={() => handleEditTransaction(tx)}
                  contentStyle={styles.txRowContent}
                >
                  <View style={[styles.txIconCircle, { backgroundColor: badgeColor + '22' }]}>
                    {isInc ? (
                      <ArrowDown size={13} color={badgeColor} />
                    ) : isSav ? (
                      <Coins size={13} color={badgeColor} />
                    ) : isGiv ? (
                      <Heart size={13} color={badgeColor} />
                    ) : (
                      <ArrowUp size={13} color={badgeColor} />
                    )}
                  </View>

                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={[styles.txCategory, { color: theme.text }]} numberOfLines={1}>
                      {tx.category}
                    </Text>
                    <Text style={[styles.txMeta, { color: theme.textMuted }]} numberOfLines={1}>
                      {formatDateDDMMYYYY(tx.date)}
                      {tx.recipientOrSource ? ` · ${tx.recipientOrSource}` : ''}
                      {tx.note ? ` · ${tx.note}` : ''}
                    </Text>
                  </View>

                  <View style={styles.txRight}>
                    <Text style={[styles.txAmount, { color: isInc ? theme.incomeColor : theme.text }]}>
                      {isInc ? '+' : '-'}
                      {currencySym}
                      {tx.amount.toLocaleString()}
                    </Text>
                    <TouchableOpacity
                      onPress={() => handleEditTransaction(tx)}
                      hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                    >
                      <Edit3 size={12} color={theme.textMuted} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => deleteTransaction(tx.id)}
                      hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                    >
                      <Trash2 size={12} color={theme.textMuted} />
                    </TouchableOpacity>
                  </View>
                </GlassCard>
              );
            })}
          </View>
        ) : (
          <GlassCard
            radius={16}
            onPress={() => setShowFabMenu(true)}
            contentStyle={{ paddingVertical: spacing.lg, alignItems: 'center', gap: 6 }}
          >
            <Text style={[styles.emptyPromptText, { color: theme.textMuted }]}>
              {isTamil
                ? 'பதிவுகள் இல்லை. சேர்க்க கீழே உள்ள + பொத்தானை அழுத்தவும்.'
                : 'No entries yet. Tap the + button below to log Income, Expense, Tithe, or Savings.'}
            </Text>
          </GlassCard>
        )}
      </ScrollView>

      {/* FLOATING + BUTTON AT BOTTOM-RIGHT CORNER */}
      <TouchableOpacity
        style={[
          styles.fabButton,
          { backgroundColor: theme.primary },
          theme.cardShadow,
        ]}
        onPress={() => setShowFabMenu(true)}
        activeOpacity={0.85}
      >
        <Plus size={22} strokeWidth={2.5} color="#090A0E" />
      </TouchableOpacity>

      {/* MODERN BRONZE QUICK-ADD ACTION SHEET */}
      <Modal
        visible={showFabMenu}
        animationType="fade"
        transparent
        onRequestClose={() => setShowFabMenu(false)}
      >
        <View style={[styles.fabSheetBackdrop, { backgroundColor: theme.modalBackdrop }]}>
          <TouchableOpacity
            style={StyleSheet.absoluteFillObject}
            activeOpacity={1}
            onPress={() => setShowFabMenu(false)}
          />
          <View
            style={[
              styles.fabSheetCard,
              { backgroundColor: theme.glassSurfaceStrong, borderColor: theme.glassBorder },
            ]}
          >
            <View style={styles.fabSheetHeader}>
              <Text style={[styles.fabSheetTitle, { color: theme.text }]}>
                {isTamil ? 'புதிய பதிவு சேர்க்க' : 'New Entry'}
              </Text>
              <TouchableOpacity onPress={() => setShowFabMenu(false)}>
                <X size={16} color={theme.textMuted} />
              </TouchableOpacity>
            </View>

            <View style={styles.fabActionsGrid}>
              {(
                [
                  { type: 'income', labelEn: 'Income', labelTa: 'வருமானம்', icon: ArrowDown, color: theme.incomeColor },
                  { type: 'expense', labelEn: 'Expense', labelTa: 'செலவு', icon: ArrowUp, color: theme.expenseColor },
                  { type: 'tithe', labelEn: 'Tithe', labelTa: 'தசமபாகம்', icon: Heart, color: theme.primary },
                  { type: 'savings', labelEn: 'Savings', labelTa: 'சேமிப்பு', icon: Coins, color: theme.accentCyan },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                return (
                  <TouchableOpacity
                    key={item.type}
                    style={[
                      styles.fabActionTile,
                      { backgroundColor: theme.glassInner, borderColor: theme.glassBorder },
                    ]}
                    onPress={() => openModal(item.type)}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.fabActionIcon, { backgroundColor: item.color + '24' }]}>
                      <Icon size={17} color={item.color} />
                    </View>
                    <Text style={[styles.fabActionLabel, { color: theme.text }]}>
                      {isTamil ? item.labelTa : item.labelEn}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>

      <AddTransactionModal
        visible={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditingTransaction(null);
        }}
        defaultType={editingTransaction ? editingTransaction.type : modalDefaultType}
        defaultDate={
          editingTransaction
            ? formatDateDDMMYYYY(editingTransaction.date)
            : isCurrentMonthNow
              ? getTodayDDMMYYYY()
              : formatDateDDMMYYYY(currentViewDate)
        }
        transactionToEdit={editingTransaction}
      />
    </GlassBackdrop>
  );
});

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: 4,
    paddingBottom: 88,
  },
  monthHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  editorialMonth: {
    fontSize: 25,
    fontWeight: '800',
    fontStyle: 'italic',
    letterSpacing: -0.6,
    lineHeight: 30,
  },
  monthArrowsRow: {
    flexDirection: 'row',
    gap: 5,
  },
  monthArrowBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceHeroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  balanceCaption: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 2,
  },
  heroBalanceVal: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.8,
    lineHeight: 33,
  },
  titheStatusPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  titheStatusText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  carryNote: {
    fontSize: 11.5,
    marginTop: 6,
  },
  ratioBarWrap: {
    marginTop: 10,
    gap: 4,
  },
  ratioTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  ratioFill: {
    height: '100%',
    borderRadius: 2,
  },
  ratioLabel: {
    fontSize: 10.5,
    fontWeight: '500',
  },
  miniSummaryGrid: {
    gap: 8,
    marginBottom: 12,
  },
  miniSummaryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  miniSummaryCell: {
    paddingHorizontal: 12,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  miniCellLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  miniCellVal: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  filterPillsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  filterPill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
  },
  filterPillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  txList: {
    gap: 8,
  },
  txRowContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 11,
    gap: 10,
  },
  txIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txCategory: {
    fontSize: 13,
    fontWeight: '700',
  },
  txMeta: {
    fontSize: 11,
    marginTop: 1,
  },
  txRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  txAmount: {
    fontSize: 13,
    fontWeight: '700',
  },
  emptyPromptText: {
    fontSize: 12.5,
    textAlign: 'center',
    paddingHorizontal: 14,
    lineHeight: 18,
  },
  fabButton: {
    position: 'absolute',
    right: 18,
    bottom: 18,
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  fabSheetBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.lg,
  },
  fabSheetCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: spacing.lg,
  },
  fabSheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  fabSheetTitle: {
    fontSize: 15.5,
    fontWeight: '800',
  },
  fabActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  fabActionTile: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  fabActionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabActionLabel: {
    fontSize: 13.5,
    fontWeight: '700',
  },
});
