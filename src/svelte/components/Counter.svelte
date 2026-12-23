<script lang="ts">
    import source from './Counter.svelte?raw'
    import { highlightSample } from '../../common/components/codeSample'
    const sampleHtml = highlightSample(source, 'xml')
    import { count, increment, decrement, incrementByAmount, doubleCount, reset } from '../store/counterStore';
    let amount = $state(0);

    function handleAmountInput(event: Event) {
        const input = event.target as HTMLInputElement;
        amount = parseInt(input.value);
    }
</script>

<div class="block">
    <div class="subtitle is-2 header-framework-test-svelte">Counter, Count is {$count}</div>
    <p class="ft-kicker">Events, conditional rendering, and input binding</p>
    {#if $count === 0}
        <p class="ft-status">The count is zero.</p>
    {:else if $count > 0}
        <p class="ft-status">The count is positive.</p>
    {:else}
        <p class="ft-status">The count is negative.</p>
    {/if}

    <div class="columns">
        <div class="column">
            <button class="button button-framework-test-svelte" onclick={increment}>Increment</button>
        </div>
        <div class="column">
            <button class="button button-framework-test-svelte" onclick={decrement}>Decrement</button>
        </div>
        <div class="column">
            <div class="field has-addons">
                <div class="control">
                    <input type="number" class="input" placeholder="Amount" bind:value={amount} oninput={handleAmountInput} />
                </div>
                <div class="control">
                    <button class="button button-framework-test-svelte" onclick={() => incrementByAmount(amount)}>Increment By Amount</button>
                </div>
            </div>
        </div>
        <div class="column">
            <button class="button button-framework-test-svelte" onclick={doubleCount}>Double Count</button>
        </div>
        <div class="column">
            <button class="button button-framework-test-svelte" onclick={reset}>Reset</button>
        </div>
    </div>
    <p class="ft-kicker">Source</p>
    <pre class="ft-code"><code class="hljs">{@html sampleHtml}</code></pre>

</div>
